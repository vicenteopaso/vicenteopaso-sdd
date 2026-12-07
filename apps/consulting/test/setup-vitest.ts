import "@testing-library/jest-dom/vitest";

import { vi } from "vitest";

// Next's navigation hooks need the App Router; the components only read the
// path and push to the router.
const navigation = vi.hoisted(() => ({ pathname: "/en" }));

vi.mock("next/navigation", async () => ({
  ...(await vi.importActual<object>("next/navigation")),
  useParams: () => ({ lang: navigation.pathname.split("/")[1] }),
  usePathname: () => navigation.pathname,
  useRouter: () => ({ push: vi.fn(), replace: vi.fn(), prefetch: vi.fn() }),
}));

export { navigation };
