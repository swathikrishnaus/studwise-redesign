import { blockContent } from "./blockContent";
import { contactDetails } from "./contactDetails";
import { enquiry } from "./enquiry";
import { jobApplication } from "./jobApplication";
import { jobOpening } from "./jobOpening";
import { post } from "./post";
import { studentSpotlight } from "./studentSpotlight";
import { testimonial } from "./testimonial";
import { university } from "./university";

/** The website's content: the "Studwise" project (admins and editors) */
export const contentSchemaTypes = [testimonial, university, studentSpotlight, post, blockContent, jobOpening, contactDetails];

/** What visitors send: the "Studwise Private" project (admins only) */
export const privateSchemaTypes = [enquiry, jobApplication];
