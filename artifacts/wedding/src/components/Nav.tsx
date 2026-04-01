import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Button } from "@/components/ui/button";

export function Nav() {
  const [isScrolled, setIsScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > window.innerHeight * 0.8);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) {
      el.scrollIntoView({ behavior: "smooth" });
    }
  };

  return (
    <AnimatePresence>
      {isScrolled && (
        <motion.nav
          initial={{ y: -100, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -100, opacity: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="fixed top-0 left-0 right-0 z-50 bg-white/80 backdrop-blur-md border-b border-border/40 py-4 px-6 md:px-12 flex items-center justify-between shadow-sm"
        >
          <div className="font-serif text-2xl font-bold text-primary tracking-widest cursor-pointer" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            O & M
          </div>
          <div className="hidden md:flex items-center gap-8 text-sm uppercase tracking-widest text-muted-foreground">
            <button onClick={() => scrollTo("story")} className="hover:text-primary transition-colors">Story</button>
            <button onClick={() => scrollTo("timeline")} className="hover:text-primary transition-colors">Timeline</button>
            <button onClick={() => scrollTo("venue")} className="hover:text-primary transition-colors">Venue</button>
            <button onClick={() => scrollTo("gallery")} className="hover:text-primary transition-colors">Gallery</button>
            <button onClick={() => scrollTo("share")} className="hover:text-primary transition-colors">Share</button>
            <button onClick={() => scrollTo("faq")} className="hover:text-primary transition-colors">FAQ</button>
          </div>
          <Button 
            onClick={() => scrollTo("rsvp")} 
            className="rounded-full bg-primary text-primary-foreground hover:bg-primary/90 font-serif text-lg px-6"
            data-testid="nav-rsvp-btn"
          >
            RSVP
          </Button>
        </motion.nav>
      )}
    </AnimatePresence>
  );
}
