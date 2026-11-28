import "server-only";
import { normalizePublicStockListing } from "./read-contracts";
import { requestJson } from "./transport.server";

const catalogUrl = "https://api.truemarkets.co/v1/gateway/assets?asset_class=stock&venue=defi&product_type=spot";
// This is the public catalog listing recorded in HL-07.
const listingId = "0016331d-4c93-4dcd-87d5-12e0ff36f931";

export async function readPublicStockListing(fetcher: typeof fetch = fetch) {
  try {
    const result = await requestJson(catalogUrl, { method: "GET" }, fetcher);
    return { listing: normalizePublicStockListing(result, listingId), checkedAt: new Date().toISOString() };
  } catch {
    return null;
  }
}
