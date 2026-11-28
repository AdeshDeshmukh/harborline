import Link from "next/link";
import { readPublicStockListing } from "../../../integrations/truemarkets/public-catalog.server";

export const metadata = { title: "Gateway listing | Harborline" };
export const dynamic = "force-dynamic";

export default async function GatewayListingPage() {
  const result = await readPublicStockListing();

  return (
    <main className="harbor-public">
      <div className="harbor-shell">
        <header className="harbor-header">
          <Link href="/" prefetch={false} className="harbor-wordmark">Harborline</Link>
          <Link href="/demo" prefetch={false} className="harbor-link">Back to sample walkthrough</Link>
        </header>
        <section className="harbor-workspace" aria-labelledby="gateway-title">
          <p className="harbor-eyebrow mb-2">True Markets Gateway · Public catalog</p>
          <h1 id="gateway-title" className="harbor-workspace-title">Tokenized stock listing</h1>
          <p className="harbor-workspace-intro">See the listing information True Markets provides for a tokenized stock.</p>
          {result ? (
            <section aria-labelledby="listing-name" className="harbor-controls mt-6 max-w-2xl">
              <h2 id="listing-name" className="wrap-anywhere">{result.listing.name} <span className="text-base font-semibold">{result.listing.symbol}</span></h2>
              <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2">
                <div><dt className="text-sm">Network</dt><dd className="font-semibold capitalize">{result.listing.chain}</dd></div>
                <div><dt className="text-sm">Provider status</dt><dd className="font-semibold capitalize wrap-anywhere">{result.listing.status}</dd></div>
                <div><dt className="text-sm">Listing ID</dt><dd className="text-sm font-semibold wrap-anywhere">{result.listing.id}</dd></div>
                <div><dt className="text-sm">Checked at</dt><dd className="text-sm font-semibold"><time dateTime={result.checkedAt}>{result.checkedAt.replace("T", " ").slice(0, 19)} UTC</time></dd></div>
              </dl>
              <p className="harbor-note">Catalog metadata only. Pricing and trading eligibility require separate checks.</p>
            </section>
          ) : (
            <section aria-labelledby="listing-unavailable" className="harbor-controls mt-6 max-w-2xl">
              <h2 id="listing-unavailable">Listing unavailable</h2>
              <p className="harbor-note">Harborline couldn’t verify this listing. Reload the page to try again.</p>
            </section>
          )}
        </section>
      </div>
    </main>
  );
}
