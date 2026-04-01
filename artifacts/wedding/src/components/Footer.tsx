import { Leaf } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-primary text-primary-foreground py-16 px-6 text-center border-t border-primary-foreground/10">
      <div className="max-w-xl mx-auto flex flex-col items-center">
        <div className="font-serif text-4xl mb-6 tracking-widest relative">
          E <span className="italic font-light text-primary-foreground/70 mx-2">&amp;</span> J
        </div>
        
        <Leaf className="w-6 h-6 text-accent mb-6" strokeWidth={1} />
        
        <p className="text-sm tracking-[0.2em] uppercase text-primary-foreground/80 mb-2">
          June 14, 2025
        </p>
        <p className="text-sm tracking-[0.2em] uppercase text-primary-foreground/80">
          Napa Valley, CA
        </p>
        
        <div className="mt-16 pt-8 border-t border-primary-foreground/20 w-full text-xs text-primary-foreground/50 tracking-wider">
          <p>Created with love. We can't wait to see you.</p>
        </div>
      </div>
    </footer>
  );
}
