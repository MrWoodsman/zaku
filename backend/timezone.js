// Must be required before anything that reads the clock (see index.js).
//
// "Today", "expired" and the reminder hour all come from the process time zone - both JS Dates
// and SQLite's date('now','localtime') read it. Docker containers and fresh LXC/VM installs run
// in UTC unless told otherwise, which shifts "today" by 1-2 hours around midnight. So the app
// picks its own zone instead of relying on how the host was set up:
//   - TZ from the environment / .env wins (docker-compose, systemd, .env)
//   - otherwise Europe/Warsaw
// Windows (local dev) is left alone: its C runtime doesn't understand IANA names like
// "Europe/Warsaw" in TZ (SQLite would fall back to UTC), and it already uses the system zone.
require("dotenv").config();

const DEFAULT_TIMEZONE = "Europe/Warsaw";

if (!process.env.TZ && process.platform !== "win32") {
  process.env.TZ = DEFAULT_TIMEZONE;
}

// The zone actually in use, for logs and for node-cron
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone;

// "YYYY-MM-DD" in the app's time zone - the same day SQLite's date('now','localtime') returns
function localDateString(date = new Date()) {
  const pad = (n) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

module.exports = { timeZone, localDateString };
