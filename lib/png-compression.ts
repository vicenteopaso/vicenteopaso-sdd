import { logError } from "@/lib/error-logging";
import { optimizePngLossless } from "@/lib/png-optimize.mjs";

/**
 * Losslessly re-encodes a PNG (lib/png-optimize.mjs); returns the input when
 * no smaller pixel-identical encoding exists.
 */
export async function compressPngLossless(input: Buffer): Promise<Buffer> {
  return (await optimizePngLossless(input)) ?? input;
}

/**
 * Applies compressPngLossless to a generated image response (next/og
 * ImageResponse). Satori/resvg encode at default zlib settings, which leaves
 * Open Graph thumbnails ~15% larger than they need to be. Status and
 * headers are kept; if compression fails, the original bytes are served.
 */
export async function compressPngResponse(
  response: Response,
): Promise<Response> {
  const input = Buffer.from(await response.arrayBuffer());
  let body: Buffer = input;
  try {
    body = await compressPngLossless(input);
  } catch (error) {
    logError(error, {
      component: "png-compression",
      action: "compressPngResponse",
      metadata: { bytes: input.length },
    });
  }

  const headers = new Headers(response.headers);
  headers.delete("content-length");
  return new Response(new Uint8Array(body), {
    status: response.status,
    headers,
  });
}
