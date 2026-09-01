import { EsDraftContent } from "../InternationalDraftContent";
export default function CareerGapResumeEs() {
  return (
    <EsDraftContent
      answer="Una laguna laboral no necesita una defensa extensa. Mantén las fechas correctas, añade contexto breve cuando facilite la lectura y concentra el resto del currículum en experiencia, formación y disponibilidad actuales. Puedes proteger motivos de salud o familia sin inventar empleos, cursos o resultados."
      relatedHref="/es/blog/que-es-un-curriculum-ats"
      relatedLabel="guía para volver al mercado laboral"
      sections={[
        {
          heading: "Decide cuánto contexto hace falta",
          paragraphs: [
            "Una pausa corta quizá no necesita explicación. Para un periodo largo puedes usar una etiqueta neutral como ‘pausa profesional’ o ‘búsqueda de empleo’, siempre que sea verdadera. La oferta y tu privacidad marcan el límite.",
          ],
          checklist: [
            "Fechas visibles",
            "Motivo breve si es necesario",
            "Sin detalles íntimos",
            "Puesto objetivo como centro",
          ],
        },
        {
          heading: "Incluye actividad real durante la pausa",
          paragraphs: [
            "Cursos, voluntariado, cuidados, proyectos freelance o práctica relacionada pueden aparecer si ocurrieron. Buscar trabajo no es un cargo y no debe convertirse en una experiencia inventada.",
          ],
          before: "2019–2024: asuntos personales.",
          after:
            "Pausa profesional, 2019–2024. Completó una formación documentada y colaboró en una actividad de voluntariado real, si corresponde.",
        },
        {
          heading: "Separa el CV, la carta y la entrevista",
          paragraphs: [
            "El currículum necesita una línea de contexto; la carta puede explicar la transición si es pertinente y la entrevista permite ampliar la respuesta. Ningún formato exige revelar un diagnóstico o una historia familiar.",
          ],
          before: "Perdí mi empleo y tuve muchos problemas.",
          after:
            "Pausa profesional por cuidados familiares, 2020–2023. Actualmente disponible para trabajo administrativo.",
        },
        {
          heading: "Vuelve a la evidencia profesional",
          paragraphs: [
            "Después de explicar el periodo, muestra las capacidades que siguen siendo relevantes. Actualiza el perfil, selecciona experiencias anteriores transferibles y describe el nivel real de las herramientas.",
          ],
          checklist: [
            "Puesto y disponibilidad",
            "Experiencia transferible",
            "Formación reciente concreta",
            "Respuesta breve preparada para entrevista",
          ],
        },
        {
          heading: "Comprueba la línea temporal",
          paragraphs: [
            "Revisa meses, años, trabajos independientes y estudios. Una cronología clara transmite más confianza que un documento recargado para esconder una pausa.",
          ],
          checklist: [
            "Sin fechas contradictorias",
            "Sin empresa o cargo ficticio",
            "Sin métricas inventadas",
            "Archivo según las instrucciones",
          ],
        },
      ]}
    />
  );
}
