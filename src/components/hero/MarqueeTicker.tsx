import Link from "next/link";

/** The client's announcements, each linking to where it's answered
    ("#consultation-panel" is the advisor form in the hero just above) */
const tickerItems = [
  { text: "7+ Years of Excellence in Study Abroad Consulting", href: "/about" },
  { text: "UK September 2027 Intake is Open!", href: "/study-destinations/uk" },
  { text: "Explore Free Education & Low-Cost Study Options in Europe!", href: "/study-destinations" },
  { text: "Not sure where to start? Book Your FREE 1-on-1 Advisory Session Today!", href: "#consultation-panel" },
  { text: "Up to 50% Scholarships Available in Top UK Universities!", href: "/services/scholarship-assistance" },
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
            {/* Rendered twice for a continuous loop; the copy is hidden from assistive tech and the tab order */}
            {[0, 1].map((copy) =>
              tickerItems.map((item) => (
                <div key={`${copy}-${item.text}`} className="flex items-center gap-4" aria-hidden={copy === 1 || undefined}>
                  <TickerLink href={item.href} hidden={copy === 1}>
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
