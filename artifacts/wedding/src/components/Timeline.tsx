import { motion } from "framer-motion";
import { Heart } from "lucide-react";

export function Timeline() {
  const events = [
    { id: "arrival", time: "8:00", text: "بداية البهجة بحضوركم" },
    { id: "ceremony", time: "8:15", text: "خطواتنا الأولى نحو السعادة" },
    { id: "photos", time: "8:45", text: "وقت المودة وتوثيق أجمل الصور معكم" },
    { id: "dinner", time: "9:30", text: "لقمة هنية بذكرى أبدية" },
    { id: "celebration", time: "10:30", text: "إيقاعات السعادة لنحتفل بلا حدود" },
  ];

  return (
    <section
      id="timeline"
      dir="rtl"
      className="pt-20 pb-24 px-6 md:px-12 bg-secondary min-h-[100dvh]"
    >
      <div className="max-w-2xl mx-auto w-full">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-14"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-3 tracking-wide">
            برنامج اليوم
          </h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto" />
        </motion.div>

        {/* Timeline rail with central line */}
        <div className="relative">
          {/* Vertical line in the middle */}
          <div className="absolute top-3 bottom-3 left-1/2 -translate-x-1/2 w-[1px] bg-primary/30" />

          <div className="space-y-10 md:space-y-14">
            {events.map((event, index) => (
              <motion.div
                key={event.id}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.6, delay: index * 0.1 }}
                className="relative grid grid-cols-[1fr_auto_1fr] items-center gap-4"
                data-testid={`timeline-event-${event.id}`}
              >
                {/* Right side (Arabic text — first column visually in RTL) */}
                <p className="text-right font-serif text-base md:text-lg text-foreground leading-relaxed pr-1">
                  {event.text}
                </p>

                {/* Center heart marker */}
                <div className="flex items-center justify-center w-8 h-8 z-10 bg-secondary">
                  <Heart
                    className="w-4 h-4 text-primary fill-primary"
                    strokeWidth={1.5}
                  />
                </div>

                {/* Left side (time) */}
                <p
                  dir="ltr"
                  className="text-left font-serif text-2xl md:text-3xl text-primary tracking-wide"
                >
                  {event.time}
                </p>
              </motion.div>
            ))}
          </div>
        </div>

        {/* Closing flourish */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.8, delay: 0.4 }}
          className="text-center mt-14"
        >
          <p className="font-serif text-sm text-muted-foreground italic">
            بانتظاركم لمشاركتنا فرحتنا
          </p>
        </motion.div>
      </div>
    </section>
  );
}
