import About from "@/components/About";
import AskHalo from "@/components/AskHalo";
import Contact from "@/components/Contact";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import Journey from "@/components/Journey";
import Life from "@/components/Life";
import Now from "@/components/Now";
import Projects from "@/components/Projects";
import StoryRings from "@/components/StoryRings";
import Tape from "@/components/Tape";
import Tilt from "@/components/Tilt";
import Tools from "@/components/Tools";
import Work from "@/components/Work";
import { posts } from "@/content/posts";
import { gallery, stories } from "@/lib/posts";

export default function Home() {
  // a ring plays the ten newest of its album; the gallery further down has every picture
  const albums = stories(posts).map((a) => ({ ...a, slides: a.slides.slice(-10) }));
  const pictures = gallery(posts);
  return (
    <main id="top">
      <Hero rings={albums.length > 0 ? <StoryRings albums={albums} total={pictures.length} /> : undefined} />
      <Tape />
      <About />
      <Journey />
      <Work />
      <Projects />
      <Tools />
      <Now />
      <Life />
      {pictures.length > 0 && <Gallery pictures={pictures} />}
      <AskHalo />
      <Contact />
      <Tilt />
    </main>
  );
}
