import { describe, expect, it, vi } from "vitest";

// Deployed functions don't ship sharp (next.config.mjs excludes it from every
// trace to keep Vercel Function storage down). Importing the OG helpers must
// still work, and an OG route that ever ran would serve the original PNG.
vi.mock("sharp", () => {
  throw new Error("Cannot find module 'sharp'");
});

const logError = vi.fn();
vi.mock("@/lib/error-logging", () => ({ logError }));

describe("png-compression without sharp installed", () => {
  it("imports without loading sharp", async () => {
    await expect(import("../../lib/png-compression")).resolves.toBeDefined();
  });

  it("serves the original bytes and logs the failure", async () => {
    const { compressOgImageResponse } =
      await import("../../lib/png-compression");
    const png = Buffer.from("png bytes");

    const response = await compressOgImageResponse(
      new Response(new Uint8Array(png), {
        status: 200,
        headers: { "content-type": "image/png" },
      }),
    );

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toBe("image/png");
    expect(Buffer.from(await response.arrayBuffer()).equals(png)).toBe(true);
    expect(logError).toHaveBeenCalledWith(
      expect.any(Error),
      expect.objectContaining({ action: "compressOgImageResponse" }),
    );
  });
});
