import { llmsTxt } from "@/lib/llms";

// Built once at build time from the content model.
export const dynamic = "force-static";

export function GET() {
  return new Response(llmsTxt(), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
}
