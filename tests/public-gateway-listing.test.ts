import { expect, test, vi } from "vitest";
import { readPublicStockListing } from "../src/integrations/truemarkets/public-catalog.server";

vi.mock("server-only", () => ({}));

const row = {
  id: "0016331d-4c93-4dcd-87d5-12e0ff36f931", symbol: "SPYX", name: "SP500",
  chain: "solana", venue: "defi", type: "spot", asset_class: "stock", status: "active",
  tradeable: true,
};

test("reads an exact catalog listing without credentials and projects only public display fields", async () => {
  const fetcher = vi.fn<typeof fetch>(async () => Response.json({ data: [row], pagination: { next_cursor: null } }));
  const result = await readPublicStockListing(fetcher);
  expect(result).toEqual({
    listing: { id: row.id, name: row.name, symbol: row.symbol, chain: row.chain, venue: row.venue, status: row.status },
    checkedAt: expect.any(String),
  });
  expect(fetcher).toHaveBeenCalledOnce();
  const [url, init] = fetcher.mock.calls[0];
  expect(url).toBe("https://api.truemarkets.co/v1/gateway/assets?asset_class=stock&venue=defi&product_type=spot");
  expect(init).toMatchObject({ method: "GET", credentials: "omit", redirect: "error", cache: "no-store" });
  expect(new Headers(init?.headers).has("Authorization")).toBe(false);
});

test.each([
  { data: [] },
  { data: [row, row] },
  { data: [{ ...row, chain: "base" }] },
  { data: [{ ...row, status: "active\n" }] },
  { data: [row], pagination: { next_cursor: "incomplete" } },
])("leaves the listing unavailable for missing, ambiguous, or invalid catalog evidence %#", async (payload) => {
  expect(await readPublicStockListing(async () => Response.json(payload))).toBeNull();
});

test("returns unavailable when the provider rejects the read", async () => {
  expect(await readPublicStockListing(async () => new Response("Rate limit", { status: 429 }))).toBeNull();
});
