import { motion } from "framer-motion";

export function Timeline() {
  const events = [
    {
      id: "arrival",
      time: "3:00 PM",
      title: "Guest Arrival & Welcome",
      description: "Find your seat and enjoy a refreshing pre-ceremony beverage."
    },
    {
      id: "ceremony",
      time: "4:00 PM",
      title: "The Ceremony",
      description: "The exchanging of vows in the sunken garden."
    },
    {
      id: "cocktails",
      time: "5:30 PM",
      title: "Cocktail Hour",
      description: "Signature drinks, hors d'oeuvres, and mingling on the terrace."
    },
    {
      id: "reception",
      time: "7:00 PM",
      title: "Dinner & Dancing",
      description: "A seated dinner followed by a night of celebration under the stars."
    }
  ];

  return (
    <section id="timeline" className="pt-20 pb-24 px-6 md:px-12 bg-secondary min-h-[100dvh]">
      <div className="max-w-3xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">Wedding Day</h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto"></div>
        </motion.div>

        <div className="relative border-l border-primary/20 ml-4 md:mx-auto md:w-[2px] md:h-full pb-8">
          {events.map((event, index) => {
            const isEven = index % 2 === 0;
            return (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, x: isEven ? -20 : 20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-50px" }}
                transition={{ duration: 0.7, delay: index * 0.15 }}
                className={`mb-12 relative flex items-center md:justify-between w-full
                  ${isEven ? "md:flex-row-reverse" : ""}`}
                data-testid={`timeline-event-${event.id}`}
              >
                {/* Timeline Dot */}
                <div className="absolute left-[-5px] md:left-1/2 md:-translate-x-1/2 w-[10px] h-[10px] rounded-full bg-primary ring-4 ring-secondary z-10" />

                <div className={`ml-8 md:ml-0 md:w-[45%] bg-card p-6 rounded-2xl shadow-sm border border-card-border
                  ${isEven ? "md:text-right" : "md:text-left"}`}
                >
                  <p className="text-primary font-serif text-2xl mb-1">{event.time}</p>
                  <h3 className="text-lg font-medium tracking-wide mb-2 text-foreground">{event.title}</h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">{event.description}</p>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
