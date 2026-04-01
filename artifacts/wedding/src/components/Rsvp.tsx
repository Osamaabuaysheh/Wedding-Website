import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useSubmitRsvp } from "@workspace/api-client-react";
import { PartyPopper } from "lucide-react";

const formSchema = z.object({
  name: z.string().min(2, "Please enter your full name"),
  email: z.string().email("Please enter a valid email address"),
  attending: z.boolean({ required_error: "Please let us know if you can make it" }),
  plusOne: z.boolean().default(false),
  plusOneName: z.string().optional(),
  dietaryRestrictions: z.string().optional(),
  message: z.string().optional()
});

export function Rsvp() {
  const [isSuccess, setIsSuccess] = useState(false);
  const submitRsvp = useSubmitRsvp();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: "",
      email: "",
      plusOne: false,
      plusOneName: "",
      dietaryRestrictions: "",
      message: ""
    }
  });

  const attending = form.watch("attending");
  const plusOne = form.watch("plusOne");

  const onSubmit = (values: z.infer<typeof formSchema>) => {
    submitRsvp.mutate({ data: values }, {
      onSuccess: () => {
        setIsSuccess(true);
      }
    });
  };

  return (
    <section id="rsvp" className="py-24 px-6 md:px-12 bg-background min-h-screen flex items-center">
      <div className="max-w-2xl mx-auto w-full">
        <AnimatePresence mode="wait">
          {!isSuccess ? (
            <motion.div
              key="form"
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-100px" }}
              exit={{ opacity: 0, scale: 0.95 }}
              transition={{ duration: 0.8 }}
              className="bg-card border border-card-border p-8 md:p-12 rounded-[2rem] shadow-lg relative overflow-hidden"
            >
              {/* Decorative corners */}
              <div className="absolute top-0 left-0 w-16 h-16 border-t-2 border-l-2 border-primary/20 rounded-tl-[2rem] m-4"></div>
              <div className="absolute top-0 right-0 w-16 h-16 border-t-2 border-r-2 border-primary/20 rounded-tr-[2rem] m-4"></div>
              <div className="absolute bottom-0 left-0 w-16 h-16 border-b-2 border-l-2 border-primary/20 rounded-bl-[2rem] m-4"></div>
              <div className="absolute bottom-0 right-0 w-16 h-16 border-b-2 border-r-2 border-primary/20 rounded-br-[2rem] m-4"></div>

              <div className="text-center mb-10 relative z-10">
                <h2 className="text-4xl font-serif text-primary mb-2">Will You Join Us?</h2>
                <p className="text-muted-foreground uppercase tracking-widest text-xs mt-4">Please respond by April 1st, 2026</p>
              </div>

              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8 relative z-10">
                  <div className="grid md:grid-cols-2 gap-6">
                    <FormField
                      control={form.control}
                      name="name"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-primary font-medium tracking-wide">Full Name</FormLabel>
                          <FormControl>
                            <Input placeholder="Jane Doe" className="rounded-xl border-border bg-background focus-visible:ring-primary h-12" data-testid="input-rsvp-name" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="email"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel className="text-primary font-medium tracking-wide">Email</FormLabel>
                          <FormControl>
                            <Input placeholder="jane@example.com" type="email" className="rounded-xl border-border bg-background focus-visible:ring-primary h-12" data-testid="input-rsvp-email" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="attending"
                    render={({ field }) => (
                      <FormItem className="space-y-3">
                        <FormLabel className="text-primary font-medium tracking-wide">Will you be attending?</FormLabel>
                        <FormControl>
                          <div className="grid grid-cols-2 gap-4">
                            <Button
                              type="button"
                              variant={field.value === true ? "default" : "outline"}
                              className={`h-14 rounded-xl text-base ${field.value === true ? 'bg-primary text-white' : 'text-foreground border-border hover:bg-secondary'}`}
                              onClick={() => field.onChange(true)}
                              data-testid="btn-rsvp-yes"
                            >
                              Joyfully Accept
                            </Button>
                            <Button
                              type="button"
                              variant={field.value === false ? "default" : "outline"}
                              className={`h-14 rounded-xl text-base ${field.value === false ? 'bg-primary text-white' : 'text-foreground border-border hover:bg-secondary'}`}
                              onClick={() => field.onChange(false)}
                              data-testid="btn-rsvp-no"
                            >
                              Regretfully Decline
                            </Button>
                          </div>
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {attending === true && (
                    <motion.div 
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={{ opacity: 0, height: 0 }}
                      className="space-y-6 overflow-hidden"
                    >
                      <FormField
                        control={form.control}
                        name="plusOne"
                        render={({ field }) => (
                          <FormItem className="space-y-3">
                            <FormLabel className="text-primary font-medium tracking-wide">Bringing a guest?</FormLabel>
                            <FormControl>
                              <div className="flex gap-4">
                                <Button
                                  type="button"
                                  variant={field.value === true ? "default" : "outline"}
                                  className={`rounded-full px-8 ${field.value === true ? 'bg-primary text-white' : 'text-foreground border-border hover:bg-secondary'}`}
                                  onClick={() => field.onChange(true)}
                                  data-testid="btn-plusone-yes"
                                >
                                  Yes
                                </Button>
                                <Button
                                  type="button"
                                  variant={field.value === false ? "default" : "outline"}
                                  className={`rounded-full px-8 ${field.value === false ? 'bg-primary text-white' : 'text-foreground border-border hover:bg-secondary'}`}
                                  onClick={() => field.onChange(false)}
                                  data-testid="btn-plusone-no"
                                >
                                  No
                                </Button>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />

                      {plusOne && (
                        <FormField
                          control={form.control}
                          name="plusOneName"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel className="text-primary font-medium tracking-wide">Guest's Name</FormLabel>
                              <FormControl>
                                <Input placeholder="John Smith" className="rounded-xl border-border bg-background focus-visible:ring-primary h-12" data-testid="input-plusone-name" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                      )}
                    </motion.div>
                  )}

                  <FormField
                    control={form.control}
                    name="dietaryRestrictions"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-primary font-medium tracking-wide">Dietary Restrictions</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Any allergies or dietary requirements?" 
                            className="rounded-xl border-border bg-background focus-visible:ring-primary resize-none min-h-[100px]" 
                            data-testid="input-rsvp-diet"
                            {...field} 
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="text-primary font-medium tracking-wide">A Message for the Couple</FormLabel>
                        <FormControl>
                          <Textarea 
                            placeholder="Leave us a note, a song request, or a memory..." 
                            className="rounded-xl border-border bg-background focus-visible:ring-primary resize-none min-h-[100px]" 
                            data-testid="input-rsvp-msg"
                            {...field} 
                          />
                        </FormControl>
                      </FormItem>
                    )}
                  />

                  <Button 
                    type="submit" 
                    className="w-full h-14 rounded-xl bg-primary hover:bg-primary/90 text-white font-serif text-xl tracking-wide shadow-md"
                    disabled={submitRsvp.isPending}
                    data-testid="btn-submit-rsvp"
                  >
                    {submitRsvp.isPending ? "Sending..." : "Send RSVP"}
                  </Button>
                </form>
              </Form>
            </motion.div>
          ) : (
            <motion.div
              key="success"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-card border border-card-border p-12 rounded-[2rem] shadow-lg text-center relative overflow-hidden"
              data-testid="rsvp-success-state"
            >
              <div className="absolute inset-0 pointer-events-none overflow-hidden">
                 {/* CSS confetti could go here, simulating with motion divs */}
                 {[...Array(20)].map((_, i) => (
                   <motion.div
                     key={i}
                     initial={{ 
                       y: "-10vh", 
                       x: "50%", 
                       opacity: 1,
                       rotate: 0,
                       scale: Math.random() * 0.5 + 0.5
                     }}
                     animate={{ 
                       y: "110vh", 
                       x: `${Math.random() * 100}%`,
                       rotate: Math.random() * 360,
                       opacity: 0
                     }}
                     transition={{ 
                       duration: Math.random() * 2 + 2, 
                       ease: "linear",
                       delay: Math.random() * 0.5
                     }}
                     className="absolute w-3 h-3 bg-accent rounded-sm"
                     style={{ left: `${Math.random() * 100}%` }}
                   />
                 ))}
              </div>
              
              <div className="w-20 h-20 bg-secondary rounded-full flex items-center justify-center mx-auto mb-6 text-primary relative z-10">
                <PartyPopper className="w-10 h-10" />
              </div>
              <h2 className="text-4xl font-serif text-primary mb-4 relative z-10">Thank You!</h2>
              <p className="text-lg text-foreground/80 mb-8 relative z-10">Your response has been received. We can't wait to celebrate with you!</p>
              
              <Button 
                variant="outline" 
                className="rounded-full border-primary text-primary hover:bg-primary/5 px-8 relative z-10"
                onClick={() => {
                  setIsSuccess(false);
                  form.reset();
                }}
                data-testid="btn-rsvp-reset"
              >
                Send Another
              </Button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </section>
  );
}
