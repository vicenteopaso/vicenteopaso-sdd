export interface Trace {
  route: string;
  files: string[];
}
export const SHARP_FILES: RegExp;
export function routeOf(traceFile: string): string;
export function unexpectedSharpTraces(traces: Trace[]): Trace[];
