import { motion } from "framer-motion";
import { MapPin, Navigation } from "lucide-react";
import { Button } from "@/components/ui/button";

export function Venue() {
  return (
    <section id="venue" className="py-24 px-6 md:px-12 bg-background">
      <div className="max-w-5xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">The Venue</h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto"></div>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8 }}
            className="flex flex-col h-full justify-center"
          >
            <div className="bg-secondary rounded-3xl p-8 md:p-12 h-full flex flex-col border border-border shadow-sm">
              <div className="mb-8">
                <h3 className="text-3xl font-serif text-primary mb-2">The Garden Estate</h3>
                <p className="text-muted-foreground tracking-wide flex items-start gap-2 mt-4">
                  <MapPin className="w-5 h-5 text-primary shrink-0 mt-0.5" />
                  <span>123 Rose Garden Lane<br/>Napa Valley, CA 94558</span>
                </p>
              </div>

              <div className="space-y-6 flex-grow">
                <div>
                  <h4 className="text-sm uppercase tracking-widest text-primary mb-1">Ceremony</h4>
                  <p className="text-foreground/80 text-sm">The Sunken Rose Garden</p>
                </div>
                <div>
                  <h4 className="text-sm uppercase tracking-widest text-primary mb-1">Reception</h4>
                  <p className="text-foreground/80 text-sm">The Grand Conservatory</p>
                </div>
              </div>

              <div className="mt-8 pt-8 border-t border-border">
                <Button variant="outline" className="w-full sm:w-auto rounded-full border-primary text-primary hover:bg-primary/5 tracking-wider uppercase text-xs" data-testid="btn-directions">
                  <Navigation className="w-4 h-4 mr-2" />
                  Get Directions
                </Button>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-50px" }}
            transition={{ duration: 0.8 }}
            className="h-[400px] md:h-full min-h-[400px] rounded-3xl overflow-hidden relative border border-border shadow-md"
          >
            {/* Decorative Map Placeholder */}
            <div className="absolute inset-0 bg-gradient-to-br from-[#e8ebe4] to-[#d1d8c9] flex flex-col items-center justify-center">
              <div className="relative">
                <div className="absolute -inset-4 bg-primary/10 rounded-full animate-ping"></div>
                <div className="absolute -inset-2 bg-primary/20 rounded-full animate-pulse"></div>
                <MapPin className="w-10 h-10 text-primary relative z-10" />
              </div>
              <div className="mt-6 font-serif text-xl text-primary/80">Napa Valley</div>
              
              {/* Decorative map lines */}
              <svg className="absolute inset-0 w-full h-full opacity-20" xmlns="http://www.w3.org/2000/svg">
                <path d="M0,100 Q150,150 250,50 T500,100" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M0,300 Q200,200 350,300 T600,250" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M150,0 Q100,150 200,300 T150,500" fill="none" stroke="currentColor" strokeWidth="2" />
                <path d="M400,0 Q350,200 450,350 T400,600" fill="none" stroke="currentColor" strokeWidth="2" />
              </svg>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
