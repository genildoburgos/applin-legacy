import { EnDraftContent } from "../InternationalDraftContent";
export default function ListSelfEmploymentEn() {
  return (
    <EnDraftContent
      answer="List self-employment as professional experience when the work was real and relevant. Use a clear title, accurate dates, services or products, tools and the type of clients or work environment. You do not need to pretend it was employment, and you do not need a company name that never existed."
      relatedHref="/en/blog/how-to-write-a-simple-professional-resume"
      relatedLabel="freelance and contract work guide"
      sections={[
        {
          heading: "Choose a clear title",
          paragraphs: [
            "Use titles such as Self-employed [trade], Independent consultant or Owner-operator only when they describe what you actually did. Put the service area or business name in the employer field if the application requires one, without inventing a legal entity.",
          ],
          checklist: [
            "Professional title",
            "City or service area when relevant",
            "Start and end dates or present",
            "Type of service or product",
          ],
        },
        {
          heading: "Describe the work, not the legal label",
          paragraphs: [
            "Recruiters need to understand your contribution. Explain the recurring tasks, customers or environments, tools and responsibility level. A tax status or registration may matter for compliance, but it is not a substitute for an experience description.",
          ],
          before: "Self-employed â€” did many services.",
          after:
            "Independent home-repair provider, 2021â€“present â€” scheduled customer visits, diagnosed minor repairs, sourced materials and documented completed work, where true.",
        },
        {
          heading: "Use clients carefully",
          paragraphs: [
            "Types of clients are often enough: homeowners, small retailers, agencies or local contractors. Name a client only with permission and only when the name helps the target role. Protect confidential information and never inflate volume or revenue.",
          ],
          checklist: [
            "Client type rather than private names",
            "Real tools and processes",
            "Results you can prove",
            "No confidential customer information",
          ],
        },
        {
          heading: "Translate independent work to the vacancy",
          paragraphs: [
            "A job description may say customer service, scheduling, inventory, preventive maintenance or delivery coordination. Use those terms when your work genuinely included them, and place them inside a sentence that shows context.",
          ],
          before: "Managed my own business and wore many hats.",
          after:
            "Scheduled service appointments, confirmed requirements with customers and tracked materials for residential repair work.",
        },
        {
          heading: "Keep the employment story honest",
          paragraphs: [
            "Self-employment can sit beside payroll roles in reverse-chronological order. If work was occasional, label it as project-based or part-time. If several clients formed one continuous practice, group them under one independent-work entry.",
          ],
          checklist: [
            "Dates do not overlap deceptively",
            "Employment type is clear",
            "The same project is not counted twice",
            "The resume explains the most relevant work first",
          ],
        },
      ]}
    />
  );
}
