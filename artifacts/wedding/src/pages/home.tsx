import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { OurStory } from "@/components/OurStory";
import { Timeline } from "@/components/Timeline";
import { Venue } from "@/components/Venue";
import { Gallery } from "@/components/Gallery";
import { GuestPhotos } from "@/components/GuestPhotos";
import { Rsvp } from "@/components/Rsvp";
import { Faq } from "@/components/Faq";
import { Footer } from "@/components/Footer";

export default function Home() {
  return (
    <main className="w-full overflow-hidden bg-background">
      <Nav />
      <Hero />
      <OurStory />
      <Timeline />
      <Venue />
      <Gallery />
      <GuestPhotos />
      <Rsvp />
      <Faq />
      <Footer />
    </main>
  );
}
