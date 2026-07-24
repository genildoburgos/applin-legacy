import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function HowToUseAiToWriteResumeContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          AI for resumes: where it helps and where it hurts
        </h2>
        <p>
          Using <strong>AI to write a resume</strong> can speed up review, organize experience and adapt wording to a job description. The problem starts when AI becomes the main author of your professional history. A good resume needs to be specific, truthful and verifiable.
        </p>
        <p>
          Treat AI as an assistant. It can read the job description, identify keywords, suggest structure, improve verbs and point out gaps. You remain responsible for checking titles, dates, employers, tools, numbers and results.
        </p>
        <p>
          If you prefer a guided workflow, Applin has a <BlogInlineLink href="/curriculo-com-ia">resume with AI</BlogInlineLink> flow. The method below works with any AI tool when you want more control.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          A safe method: job description, resume, comparison and human review
        </h2>
        <BlogChecklist
          items={[
            <span key="job"><strong className="text-foreground">Paste the job description:</strong> ask AI to extract required skills, preferred skills, tools and responsibilities.</span>,
            <span key="resume"><strong className="text-foreground">Paste your current resume:</strong> ask for a comparison without inventing missing details.</span>,
            <span key="gaps"><strong className="text-foreground">Map real gaps:</strong> if something in the job is not in your background, mark it as a gap, not as an invented skill.</span>,
            <span key="rewrite"><strong className="text-foreground">Rewrite specific experiences:</strong> ask for clearer wording using only facts you provided.</span>,
            <span key="validate"><strong className="text-foreground">Validate line by line:</strong> confirm dates, titles, employers, tools and outcomes before applying.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Base prompt to adapt a resume to a job
        </h2>
        <BlogExampleBox title="Copyable prompt">
          <p>
            <em>
              {`"Act as an ATS resume specialist. Compare my resume with the job description below. List: 1. required keywords, 2. preferred keywords, 3. real gaps in my resume, 4. sections that can be rewritten more clearly. Do not invent experience, job titles, dates, tools or results. When information is missing, mark it as 'not provided'."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          After the first diagnosis, ask for a second answer focused only on specific sections. Avoid prompts like “write a perfect resume from scratch” because they increase the risk of clichés and fabricated details.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          How to turn weak experience into stronger evidence
        </h2>
        <p>
          AI is useful for changing passive wording into action-oriented writing, but it needs context. “Improve my text” tends to generate generic adjectives. “Improve this without inventing data and preserve these tools” produces a more useful result.
        </p>
        <BlogExampleBox title="Before and after with factual control">
          <p className="font-semibold text-foreground">Before:</p>
          <p><em>Responsible for customer support and team spreadsheets.</em></p>
          <p className="font-semibold text-foreground">Prompt:</p>
          <p><em>Rewrite with an action verb, using only customer support, Excel, tracking spreadsheets and order follow-up.</em></p>
          <p className="font-semibold text-foreground">After:</p>
          <p><em>Supported customers by phone and messaging channels while updating Excel tracking sheets for order status, delivery follow-up and team pending items.</em></p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          What to ask AI for and what never to delegate
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "Keywords",
              recommended: "Extract job requirements and suggest where truthful terms fit.",
              avoid: "Add tools you do not know.",
            },
            {
              label: "Summary",
              recommended: "Improve clarity, focus and alignment with the target role.",
              avoid: "Create an exaggerated profile with seniority you do not have.",
            },
            {
              label: "Experience",
              recommended: "Rewrite real activities with action verbs and context.",
              avoid: "Invent metrics, results or projects to sound impressive.",
            },
            {
              label: "Review",
              recommended: "Check grammar, redundancy, order and readability.",
              avoid: "Accept the answer without checking dates, titles and tools.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Prompt to review ATS readability
        </h2>
        <BlogExampleBox title="Final audit prompt">
          <p>
            <em>
              {`"Review this resume as if it will be read by an ATS and by a human recruiter. Point out readability problems, confusing sections, missing keywords, generic phrases, excessive adjectives and possible inconsistencies. Do not rewrite the entire document; deliver a prioritized list of fixes."`}
            </em>
          </p>
        </BlogExampleBox>
        <p>
          This prompt helps avoid a resume that feels like generated text. The better path is usually to revise specific sections, not replace the whole document with standardized wording.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Anti-hallucination checklist before applying
        </h2>
        <BlogChecklist
          items={[
            "Did AI change any title, company, date or time period?",
            "Did it add a tool, certification or language you did not provide?",
            "Did a number or result appear without source data from you?",
            "Does the text sound too generic or promotional?",
            "Do job keywords appear inside real experience context?",
            "Is the resume still simple and ATS-friendly?",
          ]}
        />
        <p>
          To understand the screening side, combine this guide with <BlogInlineLink href="/en/blog/what-is-an-ats-resume">the ATS resume guide</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
