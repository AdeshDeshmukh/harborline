import Link from "next/link";
import { DemoWorkspace } from "../../features/demo/demo-workspace";
import { createDemoFixtures } from "../../features/demo/demo-fixtures.server";
import { ActivityContent } from "../../features/orders/activity-content";
import { ReviewContent } from "../../features/orders/review-content";

export const metadata = { title: "Sample walkthrough | Harborline" };

export default function DemoPage() {
  const { current, changed, expired, rejected, unknown, verified } = createDemoFixtures();

  return (
    <main className="harbor-public">
      <div className="harbor-shell">
        <a href="#walkthrough" className="harbor-skip sr-only focus:not-sr-only">Skip to walkthrough</a>
        <header className="harbor-header">
          <Link href="/" prefetch={false} className="harbor-wordmark">Harborline</Link>
          <div className="flex flex-wrap items-center gap-x-4">
            <p className="harbor-sample-label">Sample walkthrough · no real funds</p>
            <Link href="/demo/gateway-listing" prefetch={false} className="harbor-link">View Gateway listing</Link>
          </div>
        </header>
        <DemoWorkspace views={{
          current: <ReviewContent screen={current} embedded />,
          changed: <ReviewContent screen={changed} embedded />,
          expired: <ReviewContent screen={expired} embedded />,
          rejected: (
            <section className="rounded-2xl border border-amber-300/30 bg-slate-900 p-5 sm:p-7">
              <h2 className="text-lg font-semibold">This quote cannot be accepted</h2>
              <p className="mt-3 leading-7 text-slate-300">The example quote carried a price impact warning. The preparation result was {rejected.kind} before an order was created.</p>
              <p className="mt-3 font-medium text-amber-200">No order to approve or track.</p>
            </section>
          ),
          unknown: <ActivityContent screen={unknown} embedded />,
          verified: <ActivityContent screen={verified} embedded />,
        }} />
      </div>
    </main>
  );
}
