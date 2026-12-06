import type sharp from "sharp";

export function loadSharp(): Promise<typeof sharp>;
export function optimizePngLossless(input: Buffer): Promise<Buffer | null>;
