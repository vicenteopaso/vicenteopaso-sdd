import type { PlaywrightTestConfig } from "@playwright/test";

export declare function createPlaywrightConfig(options: {
  defaultPort: number;
}): PlaywrightTestConfig;
