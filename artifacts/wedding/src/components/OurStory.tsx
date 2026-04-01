import { motion } from "framer-motion";
import { Heart, Stars, Infinity } from "lucide-react";

export function OurStory() {
  const cards = [
    {
      id: "how-we-met",
      title: "How We Met",
      icon: Heart,
      date: "August 2018",
      text: "It started with a shared umbrella during a sudden downpour in the city. A chance encounter over coffee turned into hours of conversation, and we both knew something special had begun.",
    },
    {
      id: "the-proposal",
      title: "The Proposal",
      icon: Stars,
      date: "December 2023",
      text: "Under a canopy of stars on our favorite beach, James asked the question that would change our lives forever. Surrounded by candlelight and the sound of waves, it was a perfect 'Yes'.",
    },
    {
      id: "our-forever",
      title: "Our Forever",
      icon: Infinity,
      date: "June 2025",
      text: "Now, after years of adventures, laughter, and growing together, we are so excited to gather our favorite people in one place to celebrate the beginning of our next chapter as husband and wife.",
    }
  ];

  return (
    <section id="story" className="py-24 px-6 md:px-12 bg-background min-h-screen flex flex-col justify-center">
      <div className="max-w-4xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">Our Story</h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto"></div>
        </motion.div>

        <div className="grid md:grid-cols-3 gap-8 relative">
          <div className="hidden md:block absolute top-1/2 left-0 w-full h-[1px] bg-primary/10 -translate-y-1/2 z-0"></div>
          
          {cards.map((card, index) => (
            <motion.div
              key={card.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-50px" }}
              transition={{ duration: 0.7, delay: index * 0.2 }}
              className="bg-card border border-card-border p-8 rounded-2xl shadow-sm relative z-10 flex flex-col items-center text-center"
              data-testid={`story-card-${card.id}`}
            >
              <div className="w-12 h-12 bg-secondary rounded-full flex items-center justify-center mb-6 text-primary shadow-sm border border-primary/10">
                <card.icon className="w-5 h-5" />
              </div>
              <h3 className="text-xl font-serif text-primary mb-1">{card.title}</h3>
              <p className="text-xs uppercase tracking-widest text-muted-foreground mb-4">{card.date}</p>
              <p className="text-foreground/80 leading-relaxed text-sm">{card.text}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
