"use client";

import { Star } from "lucide-react";
import { motion, Variants } from "framer-motion";

const testimonials = [
  {
    name: "Felipe S.",
    role: "Senior Software Engineer",
    company: "Vtex",
    avatar: "/landing-page/fernando.jpg",
    text: "O Applin me ajudou a entender exatamente o que os robôs da Gupy buscavam. Fui chamado para 3 entrevistas na mesma semana após otimizar meu currículo."
  },
  {
    name: "Caroline N.",
    role: "UX Researcher",
    company: "Freelancer",
    avatar: "/landing-page/caroline.jpg",
    text: "O impacto técnico na percepção de valor do meu currículo foi imediato. A validação de palavras-chave é um divisor de águas para quem busca vagas competitivas."
  },
  {
    name: "Solange G.",
    role: "Product Manager",
    company: "Loggi",
    avatar: "/landing-page/solange.jpg",
    text: "7 versões personalizadas pelo preço de uma. Consegui adaptar meu perfil para diferentes empresas em minutos. O retorno sobre o investimento foi imediato."
  }
];

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

export default function TestimonialsSection() {
  return (
    <section id="depoimentos" className="bg-[#0A0F14] py-24 text-white border-t border-slate-800/40">
      <div className="max-w-7xl mx-auto px-6 md:px-8">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight text-white">
            Quem usa, <span className="text-[#EAB308]">aprova</span>
          </h2>
          <p className="text-slate-400 text-lg">
            Profissionais de alto nível que otimizaram suas carreiras com a inteligência do Applin.
          </p>
        </div>

        <motion.div 
          className="grid grid-cols-1 md:grid-cols-3 gap-8"
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
        >
          {testimonials.map((testimonial, i) => (
            <motion.div 
              key={i}
              variants={itemVariants}
              className="bg-slate-900/40 border border-slate-800 rounded-sm p-8 flex flex-col h-full hover:border-slate-700 transition-colors duration-300 shadow-sm"
            >
              <div className="flex gap-1 mb-6">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-4 h-4 fill-[#EAB308] text-[#EAB308]" />
                ))}
              </div>
              
              <p className="text-slate-300 text-sm leading-relaxed mb-8 flex-1 italic font-medium">
                &quot;{testimonial.text}&quot;
              </p>

              <div className="flex items-center gap-4 border-t border-slate-800 pt-6">
                <div className="relative w-12 h-12 rounded-sm overflow-hidden bg-slate-800 border border-slate-700">
                  <img
                    src={testimonial.avatar}
                    alt={testimonial.name}
                    className="object-cover w-full h-full grayscale hover:grayscale-0 transition-all duration-500"
                  />
                </div>
                <div>
                  <h4 className="text-sm font-bold text-white">{testimonial.name}</h4>
                  <p className="text-[10px] text-slate-500 uppercase tracking-widest font-bold">
                    {testimonial.role} <span className="text-slate-700 mx-1">|</span> {testimonial.company}
                  </p>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
