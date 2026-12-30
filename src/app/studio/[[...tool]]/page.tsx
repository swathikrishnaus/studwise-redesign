/* The content editor, at /studio. Sign in with the Sanity account the team
   was invited with. Everything here is configured in sanity.config.ts. */

import { NextStudio } from "next-sanity/studio";
import config from "../../../../sanity.config";

export const dynamic = "force-static";

export { metadata, viewport } from "next-sanity/studio";

export default function StudioPage() {
  return <NextStudio config={config} />;
}
