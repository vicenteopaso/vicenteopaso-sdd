import type { ViteUserConfig } from "vitest/config";

type TestConfig = NonNullable<ViteUserConfig["test"]>;

export declare const playwrightDirs: string[];
export declare const baseCoverageExclude: string[];
export declare function baseTestConfig(options?: {
  setupFiles?: string[];
  coverageExclude?: string[];
}): TestConfig & { coverage: Record<string, unknown> };
