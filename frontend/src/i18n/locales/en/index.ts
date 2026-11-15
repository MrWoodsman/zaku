import type { LocaleMessages } from "../..";
import app from "./app.json";
import common from "./common.json";
import deposit from "./deposit.json";
import errors from "./errors.json";
import nav from "./nav.json";
import planner from "./planner.json";
import recipes from "./recipes.json";
import settings from "./settings.json";
import shopping from "./shopping.json";

// The compiler flags any key that is missing here or does not exist in Polish
export const en: LocaleMessages = { app, common, deposit, errors, nav, planner, recipes, settings, shopping };
