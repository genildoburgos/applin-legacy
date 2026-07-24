import { BlogChecklist, BlogComparisonTable, BlogExampleBox, BlogInlineLink } from "../BlogContentBlocks";

export default function HowToWriteSimpleProfessionalResumeContent() {
  return (
    <div className="space-y-10 text-lg leading-8 text-muted-foreground">
      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          What makes a simple resume look professional?
        </h2>
        <p>
          A <strong>simple professional resume</strong> is not a weak document. It is a document that lets a recruiter understand your target role, experience, education and skills quickly. Clarity matters more than decoration, especially when your resume goes through an application platform before a person reviews it.
        </p>
        <p>
          Career guidance from Harvard emphasizes specific, active, organized and easy-to-scan language. That is the center of a good resume: fewer decorative phrases, more concrete evidence.
        </p>
        <p>
          If you want to adapt your resume to a specific job description, use the Applin <BlogInlineLink href="/canvas">resume analysis flow</BlogInlineLink>.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Recommended structure for a simple resume
        </h2>
        <p>
          The order below works for most candidates because it starts with what a recruiter needs to confirm first: contact details, target role, fit, work history and education.
        </p>
        <BlogChecklist
          items={[
            <span key="header"><strong className="text-foreground">Header:</strong> full name, city/country, phone, professional email and LinkedIn.</span>,
            <span key="headline"><strong className="text-foreground">Headline or target role:</strong> the role or area you are pursuing in one direct line.</span>,
            <span key="summary"><strong className="text-foreground">Professional summary:</strong> 3 to 4 lines with experience, industry, tools and strengths.</span>,
            <span key="experience"><strong className="text-foreground">Experience:</strong> company, title, dates and 3 to 5 evidence-based bullets per role.</span>,
            <span key="education"><strong className="text-foreground">Education and training:</strong> degree, institution, certifications and relevant courses.</span>,
            <span key="skills"><strong className="text-foreground">Skills:</strong> tools, systems, languages and technical skills you can verify.</span>,
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Simple resume template you can adapt
        </h2>
        <BlogExampleBox title="Base structure">
          <p className="font-semibold text-foreground">Firstname Lastname</p>
          <p>City, Country | +1 000 000 0000 | professional.email@example.com | linkedin.com/in/yourname</p>
          <p className="font-semibold text-foreground">Target Role</p>
          <p>Administrative Assistant / Customer Support Associate.</p>
          <p className="font-semibold text-foreground">Professional Summary</p>
          <p>Customer support professional with experience organizing documents, updating spreadsheets and communicating with clients. Skilled in Excel, request tracking and administrative routines. Organized profile focused on clear follow-up and service quality.</p>
          <p className="font-semibold text-foreground">Professional Experience</p>
          <p>Example Company | Administrative Assistant | Jan 2024 - Present</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Organized physical and digital documents for internal team control.</li>
            <li>Supported customers by phone and email while recording requests for follow-up.</li>
            <li>Updated spreadsheets to track orders, deadlines and payment status.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          How to write a focused summary
        </h2>
        <p>
          A resume summary should not say that you want to grow, learn or contribute. Those things are expected. It should say <strong>what role you are targeting</strong> and why your background matches it.
        </p>
        <BlogComparisonTable
          rows={[
            {
              label: "Target",
              recommended: "Administrative Assistant / Front Desk Reception.",
              avoid: "Looking for an opportunity to show my potential and grow with the company.",
            },
            {
              label: "Summary",
              recommended: "Experience in customer service, administrative routines and spreadsheet control. Skilled in Excel and document organization.",
              avoid: "Dynamic, proactive, communicative and passionate about challenges.",
            },
            {
              label: "Skills",
              recommended: "Intermediate Excel, customer service, invoicing, file organization.",
              avoid: "Punctuality, energy and willingness to learn with no context.",
            },
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          How to write a resume with little experience
        </h2>
        <p>
          If you have little formal experience, show evidence of responsibility and learning. Use academic projects, volunteer work, online courses, family business support, events or informal tasks that demonstrate professional behavior.
        </p>
        <BlogExampleBox title="Example for limited experience">
          <p className="font-semibold text-foreground">Additional Experience</p>
          <p>Inventory and customer support in a family business | 2025 - 2026</p>
          <ul className="list-disc space-y-1 pl-6">
            <li>Supported customers through messaging apps and in-person service.</li>
            <li>Organized products, checked incoming items and updated price lists.</li>
            <li>Tracked simple orders in a spreadsheet with status and value records.</li>
          </ul>
        </BlogExampleBox>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Mistakes that make a simple resume look amateur
        </h2>
        <BlogChecklist
          items={[
            "Informal email address or nickname.",
            "Full address, ID numbers, marital status or unnecessary sensitive data.",
            "Generic objective that does not mention a role or area.",
            "Experience entries without dates or activity descriptions.",
            "Courses with no provider, date or connection to the role.",
            "A file name such as resume_final_final_now.pdf.",
            "Columns, icons, skill bars or image-based text.",
          ]}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-bold tracking-tight text-foreground md:text-3xl">
          Checklist before sending
        </h2>
        <BlogChecklist
          items={[
            "Is the file named Firstname_Lastname_Resume.pdf?",
            "Does the resume fit 1 page for early career or up to 2 pages when needed?",
            "Is the PDF text selectable?",
            "Does the target role appear in the summary or headline?",
            "Do the main job keywords appear with real context?",
            "Have phone, email and LinkedIn been reviewed?",
          ]}
        />
        <p>
          For automated screening, continue with the guide on <BlogInlineLink href="/en/blog/what-is-an-ats-resume">what an ATS resume is</BlogInlineLink>.
        </p>
      </section>
    </div>
  );
}
