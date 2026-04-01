import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

export function Faq() {
  const faqs = [
    {
      id: "dress-code",
      question: "What is the dress code?",
      answer: "We request garden party formal attire. Think elegant suits, floral dresses, and sophisticated separates. Since events will be held outdoors on grass, block heels, wedges, or flats are recommended over stilettos."
    },
    {
      id: "parking",
      question: "Is there parking available at the venue?",
      answer: "Yes, complimentary valet parking will be provided at the entrance of The Garden Estate. However, if you plan on enjoying our open bar, we highly encourage using a rideshare service."
    },
    {
      id: "children",
      question: "Can I bring my children?",
      answer: "While we love your little ones, we have decided to keep our wedding and reception an adults-only affair to allow all our guests to relax and enjoy the evening."
    },
    {
      id: "accommodations",
      question: "Where should I stay?",
      answer: "We have secured a room block at The Napa Valley Inn under the Smith-Johnson wedding. Please mention our names when booking for a discounted rate. Book by May 1st to ensure availability."
    },
    {
      id: "registry",
      question: "Are you registered anywhere?",
      answer: "Your presence at our wedding is the greatest gift of all. Should you wish to honor us with a gift, we are registered at Crate & Barrel and Williams Sonoma."
    }
  ];

  return (
    <section id="faq" className="py-24 px-6 md:px-12 bg-secondary">
      <div className="max-w-3xl mx-auto w-full">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">Details</h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto"></div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-50px" }}
          transition={{ duration: 0.8, delay: 0.2 }}
          className="bg-card rounded-2xl p-6 md:p-10 shadow-sm border border-card-border"
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq) => (
              <AccordionItem key={faq.id} value={faq.id} className="border-b border-border last:border-0" data-testid={`faq-item-${faq.id}`}>
                <AccordionTrigger className="text-left font-medium text-lg text-primary hover:no-underline py-6 data-[state=open]:text-primary/80">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-foreground/80 leading-relaxed pb-6">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
}
