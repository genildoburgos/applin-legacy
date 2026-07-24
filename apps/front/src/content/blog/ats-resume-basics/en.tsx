import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function WhatIsAnAtsResumeContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          What an ATS resume means in practice
        </h2>
        <p>
          An <strong>ATS resume</strong> is a resume written for two readers at the same time: the recruiting software that stores and parses applications, and the recruiter who decides whether you move forward. ATS stands for <em>Applicant Tracking System</em>, a common name for platforms that receive applications, extract resume data, organize candidate profiles and help teams review applications more efficiently.
        </p>
        <p>
          The goal is not to trick the system. The goal is to remove noise: unreadable files, broken layouts, vague section names, missing job keywords and generic experience descriptions. A strong ATS-friendly resume is easy for software to parse and still persuasive when a person reads it.
        </p>
        <p>
          If you want to test a real resume against a job description, you can use the Applin flow to <BlogInlineLink href="/canvas">analyze your resume with AI</BlogInlineLink>. This guide focuses on the foundations to fix before you apply.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          How recruiting systems read resumes
        </h2>
        <p>
          Different platforms parse files in different ways, but the general pattern is similar: the system tries to identify contact details, education, work history, dates, job titles, skills and terms that match the role. When those elements are hidden in images, complex columns or floating text boxes, parsing becomes less reliable.
        </p>
        <p>
          A resume also needs to work for the human review that follows. Recruiters still need clear evidence: what role you held, what tools you used, what problems you solved and what results you helped deliver.
        </p>
        <BlogExampleBox title="Think of the ATS as a rushed reader">
          <p>
            It needs to understand quickly who you are, what role you are targeting, where you worked, how long you worked there, which tools you know and what outcomes you contributed to. Standard section names and selectable text reduce the chance of parsing errors.
          </p>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          A safe ATS resume structure
        </h2>
        <p>
          The safest structure is simple: one column, common headings and a clear visual hierarchy. That does not mean the resume has to look plain. It means the document should not sacrifice readability for decoration.
        </p>
        <BlogChecklist
          items={[
            <span key="header"><strong className="text-foreground">Header:</strong> name, city/country, phone, professional email and LinkedIn.</span>,
            <span key="summary"><strong className="text-foreground">Professional summary:</strong> 3 to 4 lines connecting experience, target role and core skills.</span>,
            <span key="experience"><strong className="text-foreground">Work experience:</strong> company, title, dates and achievements in reverse chronological order.</span>,
            <span key="education"><strong className="text-foreground">Education:</strong> degree, institution and graduation year or expected graduation.</span>,
            <span key="skills"><strong className="text-foreground">Skills:</strong> tools, languages, methods and technical abilities you can defend.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Keywords: use them without sounding artificial
        </h2>
        <p>
          Keywords are terms from the job description that help both systems and recruiters understand fit. They may include tools, certifications, responsibilities, industries, methods or job titles. The mistake is copying the entire job description into your resume. That creates weak writing and does not prove experience.
        </p>
        <p>
          Use keywords in context. If a role asks for <em>advanced Excel</em>, <em>Power BI</em> and <em>management reporting</em>, those words should appear inside a truthful experience that explains what you actually did with them.
        </p>
        <BlogExampleBox title="Keyword with context">
          <p className="font-semibold text-foreground">Weak:</p>
          <p><em>Excel, Power BI, reports, metrics and data analysis.</em></p>
          <p className="font-semibold text-foreground">Stronger:</p>
          <p><em>Built management reports in Excel and Power BI to track customer support indicators and reduce weekly data consolidation time.</em></p>
        </BlogExampleBox>
        <p>
          To go deeper, read the guide on <BlogInlineLink href="/en/blog/how-to-use-ai-to-write-a-resume">how to use AI to write a resume without inventing details</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          ATS formatting: recommended vs avoid
        </h2>
        <BlogComparisonTable
          rows={[
            {
              label: "File",
              recommended: "DOCX or a selectable-text PDF exported from a text editor.",
              avoid: "Scanned PDF, image-only file or rasterized text.",
            },
            {
              label: "Layout",
              recommended: "One column, consistent spacing and sections in a logical order.",
              avoid: "Parallel columns, floating boxes, complex tables and overlapping elements.",
            },
            {
              label: "Headings",
              recommended: "Experience, Education, Skills, Languages, Certifications.",
              avoid: "Creative headings that make the section meaning ambiguous.",
            },
            {
              label: "Skills",
              recommended: "Direct text: Advanced Excel, intermediate English, basic SQL.",
              avoid: "Progress bars, stars, visual percentages or icons without text.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Final checklist before applying
        </h2>
        <BlogChecklist
          items={[
            "Can I select the text in the PDF?",
            "Does my target role appear in the summary or headline?",
            "Do the most important job keywords appear in truthful experience context?",
            "Are dates easy to find and consistent?",
            "Is the resume 1 to 2 pages, depending on experience level and market expectations?",
            "Is the file name professional, such as Firstname_Lastname_Resume.pdf?",
          ]}
        />
        <p>
          For a broader base, combine this guide with <BlogInlineLink href="/en/blog/how-to-write-a-simple-professional-resume">how to write a simple professional resume</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
