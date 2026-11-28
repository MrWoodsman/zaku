const cron = require("node-cron");
const { logger } = require("../logger");
const { timeZone, localDateString } = require("../timezone");
const { sendToSubscription } = require("./pushService");
const { depositReminderText } = require("./notificationText");

// Reminders go out on these days before expiry, not every day of the last week
const STAGES = [0, 1, 3, 7];
const WINDOW_DAYS = Math.max(...STAGES);

// The smallest stage that still covers daysLeft (5 days left -> stage 7, 2 -> stage 3).
// Taking "covers" instead of "equals" means a day the server was off isn't lost: the
// reminder just goes out on the next run.
const stageFor = (daysLeft) => STAGES.find((stage) => daysLeft <= stage);

// Finds the groups that have a voucher reaching a new stage today, records those stages as
// sent and notifies the group's devices that turned reminders on. Safe to run many times a
// day - every (voucher, stage) is sent once. Returns how many groups were notified.
// `today` and `send` can be swapped in tests.
async function runDepositReminders(db, { today = localDateString(), send = sendToSubscription } = {}) {
  const vouchers = await db.all(
    `SELECT d.id, d.group_id, d.value, s.name AS shop_name, g.currency,
            CAST(julianday(date(d.expiring_date)) - julianday(?) AS INTEGER) AS days_left
     FROM deposits d
     JOIN groups g ON g.id = d.group_id
     LEFT JOIN shops s ON s.id = d.shop_id
     WHERE d.deleted_at IS NULL AND d.used_at IS NULL AND d.expiring_date IS NOT NULL
       AND date(d.expiring_date) BETWEEN ? AND date(?, '+${WINDOW_DAYS} days')
     ORDER BY d.group_id, date(d.expiring_date), d.id`,
    [today, today, today],
  );
  if (vouchers.length === 0) return 0;

  const sentRows = await db.all(
    `SELECT deposit_id, days_before FROM deposit_reminders
     WHERE deposit_id IN (${vouchers.map(() => "?").join(",")})`,
    vouchers.map((voucher) => voucher.id),
  );
  const sent = new Set(sentRows.map((row) => `${row.deposit_id}:${row.days_before}`));
  const alreadySent = (voucher) => sent.has(`${voucher.id}:${stageFor(voucher.days_left)}`);

  const byGroup = new Map();
  for (const voucher of vouchers) {
    if (!byGroup.has(voucher.group_id)) byGroup.set(voucher.group_id, []);
    byGroup.get(voucher.group_id).push(voucher);
  }

  let notifiedGroups = 0;

  for (const [groupId, groupVouchers] of byGroup) {
    const due = groupVouchers.filter((voucher) => !alreadySent(voucher));
    if (due.length === 0) continue;

    const subscriptions = await db.all(
      `SELECT ps.device_id, ps.endpoint, ps.p256dh, ps.auth, ns.locale
       FROM push_subscriptions ps
       JOIN notification_settings ns ON ns.device_id = ps.device_id
       WHERE ps.group_id = ? AND ns.deposit_reminders = 1`,
      [groupId],
    );
    // Nobody wants them yet - don't mark anything, so turning reminders on still catches up
    if (subscriptions.length === 0) continue;

    // Marked before sending: a crash halfway through means one missed reminder, not a repeat
    for (const voucher of due) {
      await db.run(`INSERT OR IGNORE INTO deposit_reminders (deposit_id, days_before) VALUES (?, ?)`, [
        voucher.id,
        stageFor(voucher.days_left),
      ]);
    }

    // The message covers every voucher expiring this week, not only the ones that hit a stage
    const nearest = groupVouchers[0];
    const summary = {
      count: groupVouchers.length,
      total: groupVouchers.reduce((sum, voucher) => sum + voucher.value, 0),
      currency: nearest.currency || "PLN",
      windowDays: WINDOW_DAYS,
      nearestShop: nearest.shop_name,
      nearestDaysLeft: nearest.days_left,
    };

    for (const sub of subscriptions) {
      await send(db, sub, {
        ...depositReminderText(sub.locale, summary),
        tag: "deposit-reminder",
        renotify: true,
        url: "/deposit",
      });
    }

    notifiedGroups += 1;
  }

  return notifiedGroups;
}

function reminderHour() {
  const hour = Number(process.env.DEPOSIT_REMINDER_HOUR || 9);
  return Number.isInteger(hour) && hour >= 0 && hour <= 23 ? hour : 9;
}

function runSafely(db, reason) {
  runDepositReminders(db)
    .then((groups) => {
      if (groups > 0) logger.info(`Przypomnienia o kuponach (${reason}): wysłano do ${groups} grup`);
    })
    .catch((error) => logger.error({ err: error }, "Błąd przypomnień o kuponach"));
}

// Daily at DEPOSIT_REMINDER_HOUR, plus once on start if that hour has already passed today
// (the server was off or restarted) - the per-stage records keep that from repeating.
function startDepositReminders(db) {
  const hour = reminderHour();
  cron.schedule(`0 ${hour} * * *`, () => runSafely(db, "harmonogram"), { timezone: timeZone });

  if (new Date().getHours() >= hour) runSafely(db, "po starcie");

  logger.info(`Przypomnienia o kuponach: codziennie o ${hour}:00 (${timeZone})`);
}

module.exports = { runDepositReminders, startDepositReminders, stageFor, STAGES };
