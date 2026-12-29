import type { CurrentUser } from "sanity";

/* Two roles, using Sanity's built-in project roles:
   - Admin (Sanity "Administrator"): everything, in both projects, and can
     invite and manage users.
   - Editor (Sanity "Editor"): blog posts, testimonials (with universities),
     student spotlights and the media library. Not a member of the "Studwise
     Private" project, so Sanity itself refuses them enquiries and
     applications.

   Job openings and contact details are admin-only in the studio: hidden from
   editors' menus and read-only for them. LIMITATION: this is a studio-level
   restriction, not a permission. Sanity's built-in Editor role can still
   change those documents through the API (custom roles, which would enforce
   it, need a higher Sanity plan). Acceptable for now because both are public
   content; see docs/CMS.md. */

/** Documents only admins may create, edit or publish in the studio */
export const ADMIN_ONLY_TYPES = new Set(["jobOpening", "contactDetails"]);

export const isAdmin = (user: Omit<CurrentUser, "role"> | null | undefined) =>
  Boolean(user?.roles.some((role) => role.name === "administrator"));
