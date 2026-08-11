import {
  BlogChecklist,
  BlogExampleBox,
  BlogInlineLink,
} from "./BlogContentBlocks";

export interface EsDraftSection {
  heading: string;
  paragraphs: readonly string[];
  checklist?: readonly string[];
  before?: string;
  after?: string;
}
export interface EsDraftContentProps {
  answer: string;
  sections: readonly EsDraftSection[];
  relatedHref: `/${string}`;
  relatedLabel: string;
}

export function EsDraftContent({
  answer,
  sections,
  relatedHref,
  relatedLabel,
}: EsDraftContentProps) {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <p className="text-xl leading-8 text-foreground">{answer}</p>
      </section>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
            {section.heading}
          </h2>
          {section.paragraphs.map((paragraph) => (
            <p key={paragraph}>{paragraph}</p>
          ))}
          {section.before && section.after ? (
            <BlogExampleBox title="Antes y después: conserva los hechos, mejora la evidencia">
              <p>
                <strong className="text-foreground">Antes:</strong>{" "}
                {section.before}
              </p>
              <p>
                <strong className="text-foreground">Después:</strong>{" "}
                {section.after}
              </p>
            </BlogExampleBox>
          ) : null}
          {section.checklist ? (
            <BlogChecklist items={section.checklist} />
          ) : null}
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Revisión final para una oferta real
        </h2>
        <p>
          Compara el documento con la oferta y conserva solo afirmaciones que
          puedas explicar. Puedes revisar también la{" "}
          <BlogInlineLink href={relatedHref}>{relatedLabel}</BlogInlineLink>{" "}
          antes de enviar.
        </p>
        <BlogChecklist
          items={[
            "El puesto objetivo aparece con claridad.",
            "Las fechas, credenciales y disponibilidad son correctas.",
            "El archivo tiene texto seleccionable y secciones reconocibles.",
            "Las palabras clave aparecen dentro de experiencias reales.",
            "El documento sigue las instrucciones de la empresa.",
          ]}
        />
        <p>
          Pega la oferta, sube tu currículum y revisa una versión adaptada en el{" "}
          <BlogInlineLink href="/canvas">Canvas de Applin</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
