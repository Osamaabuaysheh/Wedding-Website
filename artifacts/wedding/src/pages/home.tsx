import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { GuestPhotos } from "@/components/GuestPhotos";
import { Timeline } from "@/components/Timeline";
import { Images, CalendarDays, ArrowLeft } from "lucide-react";

type View = "landing" | "share" | "timeline";

function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <button
      onClick={onBack}
      className="fixed top-5 left-5 z-50 flex items-center gap-2 text-primary/70 hover:text-primary transition-colors font-sans text-sm tracking-widest uppercase"
    >
      <ArrowLeft className="w-4 h-4" />
      Back
    </button>
  );
}

function Landing({ onNavigate }: { onNavigate: (v: View) => void }) {
  return (
    <motion.div
      key="landing"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.6 }}
      className="min-h-[100dvh] flex flex-col items-center justify-center bg-secondary px-6 relative overflow-hidden"
    >
      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-center px-6">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6 }}
          className="text-[10px] uppercase tracking-[0.3em] text-primary/50 font-sans mb-6"
        >
          You are invited to celebrate
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="font-serif text-primary leading-tight"
          style={{ fontSize: "clamp(3.2rem, 18vw, 6rem)" }}
        >
          Osama
        </motion.h1>

        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.1 }}
          className="font-serif text-primary/40 text-3xl my-1"
        >
          &amp;
        </motion.p>

        <motion.h1
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.7 }}
          className="font-serif text-primary leading-tight mb-6"
          style={{ fontSize: "clamp(3.2rem, 18vw, 6rem)" }}
        >
          Maria
        </motion.h1>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.15 }}
          className="flex flex-col items-center mb-10"
        >
          <div className="w-8 h-[1px] bg-primary/30 mb-3" />
          <p className="text-xs uppercase tracking-[0.25em] text-primary/60 font-sans">May 1, 2026</p>
        </motion.div>

        {/* CTA buttons */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="flex flex-row gap-3 w-full max-w-[280px]"
        >
          <button
            onClick={() => onNavigate("share")}
            data-testid="btn-share"
            className="flex-1 flex flex-col items-center gap-2 py-6 px-4 bg-primary text-primary-foreground rounded-2xl shadow-md hover:opacity-90 active:scale-95 transition-all duration-200"
          >
            <Images className="w-5 h-5" strokeWidth={1.5} />
            <span className="font-sans text-[10px] uppercase tracking-[0.15em]">Share Photo</span>
          </button>

          <button
            onClick={() => onNavigate("timeline")}
            data-testid="btn-timeline"
            className="flex-1 flex flex-col items-center gap-2 py-6 px-4 bg-card border border-primary/20 text-primary rounded-2xl shadow-sm hover:bg-primary/5 active:scale-95 transition-all duration-200"
          >
            <CalendarDays className="w-5 h-5" strokeWidth={1.5} />
            <span className="font-sans text-[10px] uppercase tracking-[0.15em]">See the Day</span>
          </button>
        </motion.div>
      </div>
    </motion.div>
  );
}

export default function Home() {
  const [view, setView] = useState<View>("landing");

  return (
    <div className="w-full overflow-hidden bg-background">
      <AnimatePresence mode="wait">
        {view === "landing" && (
          <Landing key="landing" onNavigate={setView} />
        )}

        {view === "share" && (
          <motion.div
            key="share"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.4 }}
          >
            <BackButton onBack={() => setView("landing")} />
            <GuestPhotos />
          </motion.div>
        )}

        {view === "timeline" && (
          <motion.div
            key="timeline"
            initial={{ opacity: 0, x: 40 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -40 }}
            transition={{ duration: 0.4 }}
          >
            <BackButton onBack={() => setView("landing")} />
            <Timeline />
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
