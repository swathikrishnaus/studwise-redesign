/* ==========================================================================
   Offices — "Head office / Branch office"
   ==========================================================================
   The offices themselves are managed in the CMS (studwise.in/studio →
   Contact details → Offices) and come with getContact() / useContact();
   the original details are in data/contact.ts (fallbackContactDetails).
   ========================================================================== */

export type Office = {
  kind: "Head office" | "Branch office";
  city: string;
  address?: string;
  phones: string[];
  emails: string[];
  /** Google Maps search used for the embed and the directions link */
  mapQuery?: string;
  comingSoon?: boolean;
};

export const mapEmbedUrl = (query: string) =>
  `https://maps.google.com/maps?q=${encodeURIComponent(query)}&t=m&z=14&output=embed&iwloc=near`;

export const directionsUrl = (query: string) =>
  `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(query)}`;
