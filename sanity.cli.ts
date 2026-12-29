/* Settings for the Sanity command line (npx sanity …), e.g. the seed script
   and dataset backups. The CLI doesn't read Next.js env files, so load
   .env.local here. */

import { defineCliConfig } from "sanity/cli";

try {
  process.loadEnvFile(".env.local");
} catch {
  // No .env.local: rely on variables already set in the shell
}

export default defineCliConfig({
  api: {
    projectId: process.env.NEXT_PUBLIC_SANITY_PROJECT_ID,
    dataset: process.env.NEXT_PUBLIC_SANITY_DATASET,
  },
});
