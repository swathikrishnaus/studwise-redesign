import type { ReactNode } from "react";
import SmoothScroll from "@/components/layout/SmoothScroll";
import Footer from "@/components/layout/Footer";
import MobileTabBar from "@/components/navigation/MobileTabBar";
import FloatingDock from "@/components/layout/FloatingDock";
import AdvisorDialog from "@/components/shared/AdvisorDialog";
import PageLoader from "@/components/layout/PageLoader";
import { ContactProvider } from "@/components/layout/ContactProvider";
import { getContact } from "@/sanity/content";

/** The website's frame: loader, smooth scrolling, footer and navigation.
    Used by the (site) layout and the 404 page; the CMS studio at /studio
    sits outside it. Also hands the contact details from the CMS to client
    components (ContactProvider). */
export default async function SiteShell({ children }: { children: ReactNode }) {
  const contact = await getContact();
  return (
    <ContactProvider contact={contact}>
      {/* Brand intro on every full load and refresh */}
      <PageLoader />
      <noscript>
        <style>{`.page-loader{display:none}`}</style>
      </noscript>

      <a href="#main-content" className="skip-to-content">
        Skip to main content
      </a>

      <SmoothScroll />

      <main id="main-content" className="flex-1">
        {children}
      </main>

      <Footer />

      {/* Room under the footer for the phone tab bar, in the footer's colour */}
      <div className="lg:hidden h-[calc(5rem+env(safe-area-inset-bottom))] bg-[#0b2a45]" aria-hidden="true" />
      <MobileTabBar />
      <FloatingDock />
      <AdvisorDialog />
    </ContactProvider>
  );
}
