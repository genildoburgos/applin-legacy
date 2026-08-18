import { BlogChecklist, BlogExampleBox, BlogInlineLink } from "./BlogContentBlocks";

export interface EnDraftSection {
  heading: string;
  paragraphs: readonly string[];
  checklist?: readonly string[];
  before?: string;
  after?: string;
}

export interface EnDraftContentProps {
  answer: string;
  sections: readonly EnDraftSection[];
  relatedHref: `/${string}`;
  relatedLabel: string;
}

export function EnDraftContent({ answer, sections, relatedHref, relatedLabel }: EnDraftContentProps) {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <p className="text-xl leading-8 text-foreground">{answer}</p>
      </section>
      {sections.map((section) => (
        <section key={section.heading} className="space-y-4">
          <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">{section.heading}</h2>
          {section.paragraphs.map((paragraph) => <p key={paragraph}>{paragraph}</p>)}
          {section.before && section.after ? (
            <BlogExampleBox title="Before and after — keep the facts, improve the evidence">
              <p><strong className="text-foreground">Before:</strong> {section.before}</p>
              <p><strong className="text-foreground">After:</strong> {section.after}</p>
            </BlogExampleBox>
          ) : null}
          {section.checklist ? <BlogChecklist items={section.checklist} /> : null}
        </section>
      ))}
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">A final vacancy check</h2>
        <p>Read the posting once more and keep only claims you can explain with a real example. For a second review, use <BlogInlineLink href={relatedHref}>{relatedLabel}</BlogInlineLink> before deciding which version to send.</p>
        <BlogChecklist items={["The target title and location are clear.", "Dates, credentials and availability are accurate.", "The file uses selectable text and familiar section headings.", "Keywords appear in context rather than as a list of claims.", "The document follows the employer's instructions."]} />
        <p>Then paste the job description, upload your resume and review a tailored version in the <BlogInlineLink href="/canvas">Applin Canvas</BlogInlineLink>.</p>
      </section>
    </div>
  );
}
