import type { Linter } from "eslint";

export declare const ignores: string[];
export declare function baseConfig(options: {
  tsconfigRootDir: string;
  boundaries?: { allow?: string[] };
}): Linter.Config[];
export declare const prettierConfig: Linter.Config;
