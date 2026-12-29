import type { Metadata } from "next";
import StudyAbroadHero from "@/components/hero/StudyAbroadHero";
import AboutSection from "@/components/about/AboutSection";
import ServicesSection from "@/components/services/ServicesSection";
import StudentsSection from "@/components/students/StudentsSection";
import { destinations } from "@/data/destinations";
import UniversitiesSection from "@/components/universities/UniversitiesSection";
import OfficesSection from "@/components/offices/OfficesSection";
import HomeTestimonials from "@/components/testimonials/HomeTestimonials";
import HomeBlog from "@/components/blog/HomeBlog";
import FlightPlane from "@/components/flight/FlightPlane";
import StudentSpotlight from "@/components/spotlight/StudentSpotlight";
import { getSpotlightStudents } from "@/sanity/content";

export const metadata: Metadata = {
  title: "Studwise — Study Abroad Consultants",
  description:
    "Studwise helps students find the right universities, courses, and study destinations abroad. Expert guidance from application to arrival.",
};

export default async function HomePage() {
  const spotlightStudents = await getSpotlightStudents();
  return (
    <>
      <StudyAbroadHero />
      <AboutSection />
      <ServicesSection />
      <StudentsSection countries={destinations.map((d) => ({ name: d.short, code: d.code, slug: d.slug, region: d.region }))} />
      <UniversitiesSection />
      <StudentSpotlight students={spotlightStudents} />
      <HomeTestimonials />
      <HomeBlog />
      <OfficesSection />
      {/* Airplane that flies the About route on scroll */}
      <FlightPlane />
    </>
  );
}
