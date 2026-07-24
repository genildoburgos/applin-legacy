import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoHacerCurriculumSimpleProfesionalContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Qué hace que un currículum simple se vea profesional
        </h2>
        <p>
          Un <strong>currículum simple y profesional</strong> no es un documento pobre. Es un documento que permite entender rápidamente tu puesto objetivo, experiencia, formación y habilidades. La claridad pesa más que la decoración, sobre todo cuando el currículum pasa por una plataforma antes de llegar a una persona.
        </p>
        <p>
          Guías de carrera como la de Harvard recomiendan lenguaje específico, activo, organizado y fácil de escanear. Ese es el centro de un buen currículum: menos frases decorativas y más evidencia concreta.
        </p>
        <p>
          Si quieres adaptarlo a una vacante concreta, usa el flujo de <BlogInlineLink href="/canvas">análisis de currículum</BlogInlineLink> de Applin.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estructura recomendada para un currículum simple
        </h2>
        <p>
          El orden siguiente funciona para la mayoría de candidatos porque empieza por lo que el reclutador necesita confirmar primero: contacto, objetivo, afinidad, experiencia y formación.
        </p>
        <BlogChecklist
          items={[
            <span key="header"><strong className="text-foreground">Encabezado:</strong> nombre completo, ciudad/país, teléfono, email profesional y LinkedIn.</span>,
            <span key="target"><strong className="text-foreground">Puesto objetivo:</strong> cargo o área deseada en una línea directa.</span>,
            <span key="summary"><strong className="text-foreground">Resumen profesional:</strong> 3 o 4 líneas con experiencia, sector, herramientas y diferencial.</span>,
            <span key="experience"><strong className="text-foreground">Experiencia:</strong> empresa, cargo, fechas y 3 a 5 logros o responsabilidades por función.</span>,
            <span key="education"><strong className="text-foreground">Formación y cursos:</strong> estudios, certificaciones y cursos relevantes.</span>,
            <span key="skills"><strong className="text-foreground">Habilidades:</strong> herramientas, sistemas, idiomas y competencias técnicas verificables.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Modelo simple de currículum para adaptar
        </h2>
        <BlogExampleBox title="Estructura base">
          <p className="font-semibold text-foreground">Nombre Apellido</p>
          <p>Ciudad, País | +00 000 000 000 | email.profesional@example.com | linkedin.com/in/tunombre</p>
          <p className="font-semibold text-foreground">Puesto objetivo</p>
          <p>Asistente administrativo / Atención al cliente.</p>
          <p className="font-semibold text-foreground">Resumen profesional</p>
          <p>Profesional con experiencia en atención al cliente, organización de documentos y apoyo a rutinas administrativas. Manejo de Excel, control de planillas y comunicación con clientes. Perfil organizado y orientado al seguimiento claro de solicitudes.</p>
          <p className="font-semibold text-foreground">Experiencia profesional</p>
          <p>Empresa Ejemplo | Asistente administrativo | Ene 2024 - Actualidad</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organización de documentos físicos y digitales para control interno del equipo.</li>
            <li>Atención a clientes por teléfono y email con registro de solicitudes.</li>
            <li>Actualización de planillas para seguimiento de pedidos, plazos y pagos.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cómo escribir objetivo y resumen profesional
        </h2>
        <p>
          El objetivo debe ser corto. No necesita decir que quieres crecer, aprender o contribuir. Eso se espera. Debe decir <strong>qué puesto buscas</strong> y ayudar a ubicar tu perfil.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Objetivo",
              recommended: "Asistente administrativo / Recepción.",
              avoid: "Busco una oportunidad para mostrar mi potencial y crecer con la empresa.",
            },
            {
              label: "Resumen",
              recommended: "Experiencia en atención, rutinas administrativas y control de planillas. Manejo de Excel y organización documental.",
              avoid: "Profesional dinámico, proactivo, comunicativo y apasionado por los desafíos.",
            },
            {
              label: "Habilidades",
              recommended: "Excel intermedio, atención al cliente, facturación, organización de archivos.",
              avoid: "Puntualidad, energía y ganas de aprender sin contexto.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cómo hacer un currículum con poca experiencia
        </h2>
        <p>
          Si tienes poca experiencia formal, el currículum debe mostrar responsabilidad y aprendizaje. Incluye proyectos académicos, voluntariado, cursos online, apoyo en negocio familiar, eventos o tareas informales que demuestren comportamiento profesional.
        </p>
        <BlogExampleBox title="Ejemplo para poca experiencia">
          <p className="font-semibold text-foreground">Experiencia complementaria</p>
          <p>Organización de inventario y atención en negocio familiar | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Apoyo en atención a clientes por aplicaciones de mensajería y de forma presencial.</li>
            <li>Organización de productos, revisión de entradas y actualización de lista de precios.</li>
            <li>Control simple de pedidos en planilla con registro de estado y valores.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Errores que hacen que un currículum simple parezca amateur
        </h2>
        <BlogChecklist
          items={[
            "Email informal o con apodos.",
            "Dirección completa, documentos, estado civil o datos sensibles innecesarios.",
            "Objetivo genérico que no menciona cargo ni área.",
            "Experiencias sin fechas o sin descripción de actividades.",
            "Cursos sin institución, fecha o relación con la vacante.",
            "Archivo llamado curriculum_final_ahora_si.pdf.",
            "Columnas, iconos, barras de habilidad o texto en imagen.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist antes de enviar
        </h2>
        <BlogChecklist
          items={[
            "¿El archivo se llama Nombre_Apellido_CV.pdf?",
            "¿El currículum cabe en 1 página para inicio de carrera o hasta 2 cuando hace falta?",
            "¿El texto del PDF es seleccionable?",
            "¿El puesto objetivo aparece en el resumen o encabezado?",
            "¿Las palabras clave de la vacante aparecen con contexto real?",
            "¿Teléfono, email y LinkedIn fueron revisados?",
          ]}
        />
        <p>
          Para procesos con filtros automatizados, continúa con <BlogInlineLink href="/es/blog/que-es-un-curriculum-ats">qué es un currículum ATS</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
