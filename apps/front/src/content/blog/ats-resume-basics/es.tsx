import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function QueEsUnCurriculumAtsContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Qué es un currículum ATS en la práctica
        </h2>
        <p>
          Un <strong>currículum ATS</strong> es un currículum escrito para dos lectores al mismo tiempo: el software de reclutamiento que organiza candidaturas y la persona reclutadora que decide quién avanza. ATS significa <em>Applicant Tracking System</em>, el nombre común de las plataformas que reciben postulaciones, extraen datos del currículum y ayudan a revisar perfiles.
        </p>
        <p>
          El objetivo no es engañar al sistema. El objetivo es reducir ruido: archivos ilegibles, diseños rotos, secciones con nombres ambiguos, palabras clave ausentes y experiencias descritas de forma genérica. Un buen currículum compatible con ATS se puede leer por software y también resulta claro para una persona.
        </p>
        <p>
          Si quieres probar un currículum real contra una descripción de vacante, puedes usar el flujo de Applin para <BlogInlineLink href="/canvas">analizar tu currículum con IA</BlogInlineLink>. Este artículo cubre la base que conviene ajustar antes de postular.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cómo leen un currículum los sistemas de reclutamiento
        </h2>
        <p>
          Cada plataforma puede interpretar archivos de forma distinta, pero el patrón general es parecido: el sistema intenta identificar datos de contacto, educación, experiencia, fechas, cargos, habilidades y términos relacionados con la vacante. Cuando esos elementos están en imágenes, columnas complejas o cajas de texto flotantes, la lectura se vuelve menos confiable.
        </p>
        <p>
          El currículum también debe funcionar para la revisión humana posterior. La persona reclutadora necesita evidencia clara: qué cargo ocupaste, qué herramientas usaste, qué problemas resolviste y qué resultados ayudaste a entregar.
        </p>
        <BlogExampleBox title="Piensa en el ATS como un lector con prisa">
          <p>
            Necesita entender rápido quién eres, qué puesto buscas, dónde trabajaste, durante cuánto tiempo, qué herramientas dominas y qué resultados lograste. Los nombres de sección conocidos y el texto seleccionable reducen errores de lectura.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Estructura segura para un currículum ATS
        </h2>
        <p>
          La estructura más segura es simple: una columna, títulos conocidos y jerarquía visual clara. Eso no significa que el currículum deba verse pobre. Significa que el diseño no debe dificultar la extracción del texto.
        </p>
        <BlogChecklist
          items={[
            <span key="header"><strong className="text-foreground">Encabezado:</strong> nombre, ciudad/país, teléfono, email profesional y LinkedIn.</span>,
            <span key="summary"><strong className="text-foreground">Resumen profesional:</strong> 3 o 4 líneas que conecten experiencia, puesto objetivo y competencias principales.</span>,
            <span key="experience"><strong className="text-foreground">Experiencia:</strong> empresa, cargo, fechas y logros en orden cronológico inverso.</span>,
            <span key="education"><strong className="text-foreground">Educación:</strong> carrera, institución y año de finalización o fecha prevista.</span>,
            <span key="skills"><strong className="text-foreground">Habilidades:</strong> herramientas, idiomas, metodologías y competencias técnicas reales.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Palabras clave: cómo usarlas sin sonar artificial
        </h2>
        <p>
          Las palabras clave son términos de la descripción de la vacante que ayudan al sistema y al reclutador a entender afinidad. Pueden ser herramientas, certificaciones, responsabilidades, industrias, metodologías o cargos. El error común es copiar toda la vacante dentro del currículum.
        </p>
        <p>
          Úsalas con contexto. Si la vacante pide <em>Excel avanzado</em>, <em>Power BI</em> e <em>informes gerenciales</em>, esos términos deben aparecer dentro de una experiencia verdadera que explique qué hiciste con ellos.
        </p>
        <BlogExampleBox title="Palabra clave con contexto">
          <p className="font-semibold text-foreground">Débil:</p>
          <p><em>Excel, Power BI, informes, indicadores y análisis de datos.</em></p>
          <p className="font-semibold text-foreground">Mejor:</p>
          <p><em>Construí informes gerenciales en Excel y Power BI para dar seguimiento a indicadores de atención y reducir el tiempo semanal de consolidación de datos.</em></p>
        </BlogExampleBox>
        <p>
          Para profundizar, lee también <BlogInlineLink href="/es/blog/como-usar-ia-para-crear-un-curriculum">cómo usar IA para crear un currículum sin inventar datos</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Formato ATS: recomendado vs evitar
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Archivo",
              recommended: "DOCX o PDF con texto seleccionable exportado desde un editor de texto.",
              avoid: "PDF escaneado, imagen o archivo con texto rasterizado.",
            },
            {
              label: "Diseño",
              recommended: "Una columna, espaciado consistente y secciones en orden lógico.",
              avoid: "Dos columnas paralelas, cajas flotantes, tablas complejas y elementos superpuestos.",
            },
            {
              label: "Títulos",
              recommended: "Experiencia, Educación, Habilidades, Idiomas, Certificaciones.",
              avoid: "Títulos creativos que vuelven ambigua la sección.",
            },
            {
              label: "Skills",
              recommended: "Texto directo: Excel avanzado, inglés intermedio, SQL básico.",
              avoid: "Barras de progreso, estrellas, porcentajes visuales o iconos sin texto.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist final antes de postular
        </h2>
        <BlogChecklist
          items={[
            "¿Puedo seleccionar el texto del PDF?",
            "¿Mi puesto objetivo aparece en el resumen o encabezado?",
            "¿Las palabras clave principales de la vacante aparecen dentro de experiencias reales?",
            "¿Las fechas son fáciles de encontrar y consistentes?",
            "¿El currículum tiene 1 o 2 páginas según mi trayectoria y el mercado?",
            "¿El archivo tiene un nombre profesional, como Nombre_Apellido_CV.pdf?",
          ]}
        />
        <p>
          Para completar la base, combina este artículo con <BlogInlineLink href="/es/blog/como-hacer-un-curriculum-simple-y-profesional">cómo hacer un currículum simple y profesional</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
