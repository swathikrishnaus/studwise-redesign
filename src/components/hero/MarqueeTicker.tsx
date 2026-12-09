import Link from "next/link";

/** The client's announcements (shortened), each linking to where it's answered
    ("#consultation-panel" is the advisor form in the hero just above) */
const tickerItems = [
  { text: "7+ Years of Excellence", href: "/about" },
  { text: "UK Sep 2027 Intake Open", href: "/study-destinations/uk" },
  { text: "Free & Low-Cost Study in Europe", href: "/study-destinations" },
  { text: "Free 1-on-1 Advisory Session", href: "#consultation-panel" },
  { text: "Up to 50% UK Scholarships", href: "/services/scholarship-assistance" },
];

function TickerLink({ href, hidden, children }: { href: string; hidden: boolean; children: string }) {
  const props = {
    tabIndex: hidden ? -1 : undefined,
    className:
      "text-slate-300 font-normal transition-colors hover:text-white focus-visible:text-white focus-visible:outline-none focus-visible:underline underline-offset-4",
  };
  // A plain anchor for in-page links (Next's Link would route them)
  return href.startsWith("#") ? (
    <a href={href} {...props}>
      {children}
    </a>
  ) : (
    <Link href={href} {...props}>
      {children}
    </Link>
  );
}

export default function MarqueeTicker() {
  return (
    // Inset by the same gutter as the panels above it, with rounded ends
    <div className="w-full max-w-[1728px] mx-auto px-3 sm:px-4 lg:px-6 xl:px-7 pb-3 sm:pb-4 lg:pb-6 relative z-20">
      <aside
        className="w-full rounded-2xl lg:rounded-3xl bg-[#081736] text-slate-200 overflow-hidden select-none py-3.5 sm:py-4"
        aria-label="Announcements"
      >
        {/* Text fades out at both ends, inside the rounded bar; hovering pauses it */}
        <div className="[mask-image:linear-gradient(to_right,transparent,black_4%,black_96%,transparent)]">
          <div className="animate-marquee flex items-center whitespace-nowrap gap-8 text-xs sm:text-[13px] font-normal tracking-wide uppercase">
            {/* Four rounds of the short list, so each half of the loop is wider than
                the bar on any screen; only the first round is read out and tabbable */}
            {[0, 1, 2, 3].map((round) =>
              tickerItems.map((item) => (
                <div key={`${round}-${item.text}`} className="flex items-center gap-4" aria-hidden={round > 0 || undefined}>
                  <TickerLink href={item.href} hidden={round > 0}>
                    {item.text}
                  </TickerLink>
                  <span className="text-[#38BDF8] font-normal text-sm select-none" aria-hidden="true">
                    ✦
                  </span>
                </div>
              )),
            )}
          </div>
        </div>
      </aside>
    </div>
  );
}
