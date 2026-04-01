import { motion } from "framer-motion";
import gallery1 from "@/assets/images/gallery-1.png";
import gallery2 from "@/assets/images/gallery-2.png";
import gallery3 from "@/assets/images/gallery-3.png";
import gallery4 from "@/assets/images/gallery-4.png";
import gallery5 from "@/assets/images/gallery-5.png";
import gallery6 from "@/assets/images/gallery-6.png";

export function Gallery() {
  const images = [
    { src: gallery1, alt: "Couple holding hands", className: "col-span-1 row-span-2 aspect-[3/4]" },
    { src: gallery3, alt: "Outdoor ceremony", className: "col-span-2 row-span-1 aspect-[16/9]" },
    { src: gallery2, alt: "Floral arrangement", className: "col-span-1 row-span-1 aspect-square" },
    { src: gallery4, alt: "Couple silhouette", className: "col-span-1 row-span-1 aspect-square" },
    { src: gallery6, alt: "Table setting", className: "col-span-1 row-span-2 aspect-[3/4]" },
    { src: gallery5, alt: "Wedding flowers", className: "col-span-2 row-span-1 aspect-[16/9]" },
  ];

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.8, ease: "easeOut" } }
  };

  return (
    <section id="gallery" className="py-24 px-6 md:px-12 bg-secondary/50">
      <div className="max-w-6xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.8 }}
          className="text-center mb-16"
        >
          <h2 className="text-4xl md:text-5xl font-serif text-primary mb-4 tracking-wide">Moments</h2>
          <div className="w-12 h-[1px] bg-primary/40 mx-auto"></div>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-2 md:grid-cols-3 gap-4 auto-rows-[minmax(150px,auto)] md:auto-rows-[minmax(200px,auto)]"
        >
          {images.map((image, index) => (
            <motion.div 
              key={index} 
              variants={itemVariants}
              className={`rounded-xl overflow-hidden relative shadow-sm group ${image.className}`}
            >
              <img 
                src={image.src} 
                alt={image.alt} 
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-primary/10 opacity-0 group-hover:opacity-100 transition-opacity duration-500"></div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
