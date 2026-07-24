import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function ComoUsarIaParaCrearCurriculumContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          IA para currículum: dónde ayuda y dónde perjudica
        </h2>
        <p>
          Usar <strong>IA para crear un currículum</strong> puede acelerar la revisión, organizar experiencias y adaptar el texto a una vacante. El problema empieza cuando la IA se vuelve autora principal de tu historia profesional. Un buen currículum debe ser específico, verdadero y verificable.
        </p>
        <p>
          La IA debe funcionar como asistente: lee la vacante, identifica palabras clave, sugiere estructura, mejora verbos y señala vacíos. Tú sigues siendo responsable de validar cargos, fechas, empresas, herramientas, números y resultados.
        </p>
        <p>
          Si prefieres un flujo guiado, Applin tiene una experiencia de <BlogInlineLink href="/canvas">análisis de currículum</BlogInlineLink>. El método de abajo sirve con cualquier herramienta de IA cuando necesitas más control.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Método seguro: vacante, currículum, comparación y revisión humana
        </h2>
        <BlogChecklist
          items={[
            <span key="job"><strong className="text-foreground">Pega la descripción de la vacante:</strong> pide a la IA extraer requisitos obligatorios, deseables, herramientas y responsabilidades.</span>,
            <span key="resume"><strong className="text-foreground">Pega tu currículum actual:</strong> pide compararlo con la vacante sin inventar datos ausentes.</span>,
            <span key="gaps"><strong className="text-foreground">Mapea vacíos reales:</strong> si algo de la vacante no existe en tu trayectoria, trátalo como ausencia, no como habilidad inventada.</span>,
            <span key="rewrite"><strong className="text-foreground">Reescribe experiencias específicas:</strong> pide frases más claras usando solo hechos informados por ti.</span>,
            <span key="validate"><strong className="text-foreground">Valida línea por línea:</strong> confirma fechas, cargos, empresas, herramientas y resultados antes de postular.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompt base para adaptar el currículum a una vacante
        </h2>
        <BlogExampleBox title="Prompt listo para copiar">
          <p>
            <em>
              {`"Actúa como especialista en currículum ATS. Compara mi currículum con la descripción de la vacante de abajo. Lista: 1. palabras clave obligatorias, 2. palabras clave deseables, 3. vacíos reales en mi currículum, 4. secciones que pueden reescribirse con más claridad. No inventes experiencia, cargos, fechas, herramientas ni resultados. Cuando falte información, marca 'no informado'."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          Después del primer diagnóstico, pide una segunda respuesta solo para reescribir secciones específicas. Evita pedir “haz un currículum perfecto desde cero”, porque aumenta el riesgo de clichés y datos fabricados.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Cómo transformar una experiencia débil en evidencia más fuerte
        </h2>
        <p>
          La IA ayuda a convertir frases pasivas en texto orientado a acción, pero necesita contexto. “Mejora mi texto” suele generar adjetivos genéricos. “Mejora sin inventar datos y conserva estas herramientas” da un resultado más útil.
        </p>
        <BlogExampleBox title="Antes y después con control factual">
          <p className="font-semibold text-foreground">Antes:</p>
          <p><em>Responsable de atención al cliente y hojas de cálculo del equipo.</em></p>
          <p className="font-semibold text-foreground">Prompt:</p>
          <p><em>Reescribe con verbo de acción, manteniendo solo atención a clientes, Excel, planillas de control y seguimiento de pedidos.</em></p>
          <p className="font-semibold text-foreground">Después:</p>
          <p><em>Atendí clientes por teléfono y canales de mensajería, actualizando planillas en Excel para controlar pedidos, estado de entrega y pendientes del equipo.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Qué pedir a la IA y qué nunca delegar
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Palabras clave",
              recommended: "Extraer requisitos de la vacante y sugerir dónde encajar términos reales.",
              avoid: "Agregar herramientas que no dominas.",
            },
            {
              label: "Resumen",
              recommended: "Mejorar claridad, foco y alineación con el puesto objetivo.",
              avoid: "Crear un perfil exagerado con un nivel de experiencia que no tienes.",
            },
            {
              label: "Experiencias",
              recommended: "Reescribir actividades reales con verbo de acción y contexto.",
              avoid: "Inventar métricas, resultados o proyectos para impresionar.",
            },
            {
              label: "Revisión",
              recommended: "Corregir gramática, redundancia, orden y legibilidad.",
              avoid: "Aceptar la respuesta sin revisar fechas, cargos y herramientas.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompt para revisar ATS y legibilidad
        </h2>
        <BlogExampleBox title="Prompt de auditoría final">
          <p>
            <em>
              {`"Revisa este currículum como si fuera leído por un ATS y por una persona reclutadora. Señala problemas de legibilidad, secciones confusas, palabras clave ausentes, frases genéricas, exceso de adjetivos y posibles inconsistencias. No reescribas todo el documento; entrega una lista priorizada de ajustes."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          Este prompt ayuda a evitar un currículum con apariencia de texto generado. La mejor salida suele ser revisar partes específicas, no reemplazar todo con una redacción estándar.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist anti-alucinación antes de postular
        </h2>
        <BlogChecklist
          items={[
            "¿La IA cambió algún cargo, empresa, fecha o período?",
            "¿Agregó una herramienta, certificación o idioma que no informaste?",
            "¿Apareció un número o resultado sin datos proporcionados por ti?",
            "¿El texto quedó demasiado genérico o promocional?",
            "¿Las palabras clave de la vacante aparecen dentro de experiencias reales?",
            "¿El currículum sigue siendo simple y compatible con ATS?",
          ]}
        />
        <p>
          Para entender la etapa de filtrado, combina este artículo con <BlogInlineLink href="/es/blog/que-es-un-curriculum-ats">la guía de currículum ATS</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
