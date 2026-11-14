import type { LocaleMessages } from "../..";
import { app } from "./app";
import { common } from "./common";
import { deposit } from "./deposit";
import { errors } from "./errors";
import { nav } from "./nav";
import { planner } from "./planner";
import { recipes } from "./recipes";
import { settings } from "./settings";
import { shopping } from "./shopping";

// The compiler flags any key that is missing here or does not exist in Polish
export const en: LocaleMessages = { app, common, deposit, errors, nav, planner, recipes, settings, shopping };
