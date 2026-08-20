import { EsDraftContent } from "../InternationalDraftContent";
export default function ReturnToWorkResumeEs() {
  return (
    <EsDraftContent
      answer="Un currículum para volver al mercado laboral debe conectar la experiencia anterior con el puesto que buscas ahora. Explica una pausa solo cuando ayude a entender las fechas, incorpora formación, voluntariado o trabajo real del periodo y protege los detalles personales que no son necesarios para evaluar tu capacidad profesional."
      relatedHref="/es/blog/que-es-un-curriculum-ats"
      relatedLabel="guía sobre lagunas laborales"
      sections={[
        {
          heading: "Define el regreso profesional",
          paragraphs: [
            "El perfil debe decir qué puesto buscas y qué puedes aportar hoy. No conviertas el currículum en una justificación de la pausa: la experiencia transferible, la formación reciente y la disponibilidad son más útiles para la oferta.",
          ],
          checklist: [
            "Puesto objetivo",
            "Horario o disponibilidad",
            "Experiencia anterior relevante",
            "Formación o actividad reciente real",
          ],
        },
        {
          heading: "Explica el periodo sin trabajo con brevedad",
          paragraphs: [
            "Cuidados familiares, salud, estudios, mudanza o desempleo pueden requerir distinto nivel de detalle. Una frase como ‘pausa profesional por cuidados familiares’ puede dar contexto sin revelar diagnósticos ni información de terceros.",
          ],
          before: "2019–2024: problemas personales y muchas dificultades.",
          after:
            "Pausa profesional por cuidados familiares, 2019–2024. Actualmente disponible para trabajo administrativo a tiempo completo.",
        },
        {
          heading: "Incluye actividades verdaderas",
          paragraphs: [
            "Si hiciste un curso, trabajo independiente, voluntariado o proyecto, descríbelo con sus fechas y tareas reales. No presentes la búsqueda de empleo como un cargo ni inventes una actividad para cerrar el intervalo.",
          ],
          checklist: [
            "Curso o formación real",
            "Trabajo autónomo claramente identificado",
            "Voluntariado con tareas concretas",
            "Fechas que no contradicen la trayectoria",
          ],
        },
        {
          heading: "Recupera habilidades transferibles",
          paragraphs: [
            "Atención, agenda, registros, compras, coordinación y herramientas digitales pueden volver a ser relevantes. Elige los ejemplos que responden a la oferta y describe el nivel que realmente tienes.",
          ],
          before: "Quiero una oportunidad para volver a empezar.",
          after:
            "Profesional administrativo que retoma el mercado laboral con experiencia en agenda, registros y atención a clientes, además de formación reciente en hojas de cálculo.",
        },
        {
          heading: "Prepara también la entrevista",
          paragraphs: [
            "El CV puede ser breve y la entrevista puede aportar contexto. Practica una explicación factual de una o dos frases seguida de tu disponibilidad y de una evidencia de preparación actual.",
          ],
          checklist: [
            "Explicación breve",
            "Privacidad respetada",
            "Disponibilidad clara",
            "Ejemplo que demuestra preparación",
          ],
        },
      ]}
    />
  );
}
