"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, FileText, Briefcase, BarChart3, Globe, Shield } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

const ProductCard = ({ 
  title, 
  description, 
  icon: Icon, 
  href, 
  status = "active",
  badge
}: { 
  title: string; 
  description: string; 
  icon: any; 
  href: string; 
  status?: "active" | "soon";
  badge?: string;
}) => (
  <Link 
    href={href}
    className={`group relative p-8 rounded-sm border transition-all duration-300 flex flex-col h-full bg-white ${
      status === "active" 
      ? "border-slate-200 hover:border-slate-900 hover:shadow-xl hover:-translate-y-1" 
      : "border-slate-100 opacity-60 cursor-default"
    }`}
  >
    <div className="flex justify-between items-start mb-6">
      <div className={`p-3 rounded-sm ${status === "active" ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-400"}`}>
        <Icon size={24} />
      </div>
      {badge && (
        <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-widest bg-amber-100 text-amber-700 rounded-sm">
          {badge}
        </span>
      )}
    </div>
    
    <h3 className="text-xl font-semibold text-slate-900 mb-3 group-hover:text-slate-900 transition-colors">
      {title}
    </h3>
    <p className="text-slate-500 text-sm leading-relaxed mb-8 flex-grow">
      {description}
    </p>
    
    <div className="flex items-center text-sm font-bold uppercase tracking-widest text-slate-900 group-hover:gap-2 transition-all">
      {status === "active" ? (
        <>
          Explorar <ArrowRight size={16} className="ml-1" />
        </>
      ) : (
        "Em breve"
      )}
    </div>
  </Link>
);

export default function HomePage() {
  return (
    <div className="min-h-screen bg-white font-sans selection:bg-slate-900 selection:text-white">
      {/* Background Grid Pattern */}
      <div className="fixed inset-0 z-0 pointer-events-none opacity-[0.03]" 
           style={{ backgroundImage: 'radial-gradient(#000 1px, transparent 1px)', backgroundSize: '40px 40px' }}>
      </div>

      <Header />

      <main className="relative z-10 pt-32 pb-24">
        {/* Hero Section */}
        <section className="container mx-auto px-6 lg:px-8 max-w-7xl mb-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-3xl"
          >
            {/* <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-slate-100 text-slate-600 text-xs font-medium mb-8">
              <Shield size={12} />
              <span>Career Automation Infrastructure</span>
            </div> */}
            
            <h1 className="text-5xl md:text-7xl font-semibold tracking-tight text-slate-900 mb-8 pt-10">
              Orquestre sua <br />
              <span className="text-slate-500">evolução profissional.</span>
            </h1>
            
            <p className="text-xl text-slate-600 leading-relaxed mb-12 max-w-2xl font-medium">
              Agentes de IA modulares projetados para engenharia de carreira, 
              otimização estratégica e inteligência de mercado.
            </p>

            <div className="flex flex-wrap gap-4 mb-14">
              <Link href="/curriculos">
                <button className="px-8 py-4 bg-slate-900 text-white font-bold rounded-sm hover:bg-slate-800 transition-all flex items-center gap-2">
                  Começar agora <ArrowRight size={18} />
                </button>
              </Link>
              <Link href="/documentacao">
                <button className="px-8 py-4 border border-slate-200 text-slate-600 font-bold rounded-sm hover:bg-slate-50 transition-all">
                  Documentação
                </button>
              </Link>
            </div>
          </motion.div>
        </section>

        {/* Product Grid */}
        {/* <section className="container mx-auto px-6 lg:px-8 max-w-7xl">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            <ProductCard 
              title="Applin CV"
              description="Otimização estratégica para ATS via Gemini. Sincronize seu perfil com qualquer vaga em segundos."
              icon={FileText}
              href="/curriculos"
              badge="Otimizador IA"
            />
            <ProductCard 
              title="LinkedIn Engine"
              description="Engenharia de networking e perfil. Automatize sua presença na maior rede profissional do mundo."
              icon={Briefcase}
              href="#"
              status="soon"
            />
            <ProductCard 
              title="Career Analytics"
              description="Métricas de visibilidade e performance. Entenda como o mercado enxerga sua trajetória."
              icon={BarChart3}
              href="#"
              status="soon"
            />
          </div>
        </section> */}

        {/* Technical Section */}
        <section className="container mx-auto px-6 lg:px-8 max-w-7xl mt-32">
          <div className="p-12 rounded-sm border border-slate-800 bg-slate-900 flex flex-col md:flex-row items-center justify-between gap-12 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 blur-[100px] rounded-full" />
            
            <div className="max-w-xl relative z-10">
              <h2 className="text-2xl font-semibold text-white mb-4">Arquitetura de Próxima Geração</h2>
              <p className="text-slate-300 leading-relaxed mb-6 font-medium">
                Nossa infraestrutura utiliza modelos de linguagem de ponta e heurísticas customizadas 
                para garantir que sua representação profissional seja tecnicamente impecável e 
                estrategicamente posicionada.
              </p>
              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <Globe size={14} /> Global Availability
                </div>
                <div className="flex items-center gap-2 text-xs font-bold text-slate-400 uppercase tracking-widest">
                  <Shield size={14} /> Enterprise Security
                </div>
              </div>
            </div>
            <div className="relative w-full md:w-64 h-64 grayscale opacity-40 group hover:opacity-100 transition-opacity duration-700">
               <Image src="/applin/applin-vertical-logo-yellow.png" alt="Applin" fill className="object-contain" />
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
