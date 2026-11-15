import { Config } from "@remotion/cli/config";

// Lossless frames: JPEG intermediates would soften text and add colour artefacts
Config.setVideoImageFormat("png");
Config.setOverwriteOutput(true);
