import { EnDraftContent } from "../InternationalDraftContent";
export default function CareerGapResumeEn() {
  return (
    <EnDraftContent
      answer="An employment gap does not need a long defence. Keep dates accurate, add brief context only when it helps the reader and focus the rest of the resume on relevant experience, learning and current availability. Private reasons can stay private; invented jobs or achievements create a bigger risk."
      relatedHref="/en/blog/how-to-write-a-simple-professional-resume"
      relatedLabel="returning after caregiving guide"
      sections={[
        {
          heading: "Decide whether context is needed",
          paragraphs: [
            "A short gap may need no explanation. A longer gap can be labelled Career break when that makes the timeline easier to read. The right detail depends on the market, role and your comfort.",
          ],
          checklist: [
            "Dates are visible",
            "Reason is brief if included",
            "No intimate information is required",
            "Target role remains the focus",
          ],
        },
        {
          heading: "Name real activity during the gap",
          paragraphs: [
            "Courses, volunteering, caregiving, freelance projects and job-related practice can be included when they happened. Job searching by itself is not an employment entry.",
          ],
          before: "2019–2024 — handled personal matters and kept busy.",
          after:
            "Career break, 2019–2024. Completed a documented course in 2023 and supported documented volunteer or project activity, if applicable.",
        },
        {
          heading: "Explain without oversharing",
          paragraphs: [
            "You can say family caregiving, health recovery or relocation without adding a diagnosis, family history or other private detail. If the gap is not relevant to performance, a single line is usually enough.",
          ],
          checklist: [
            "One factual sentence",
            "Current availability",
            "One relevant proof point",
            "No invented projects or employment",
          ],
        },
        {
          heading: "Review the timeline honestly",
          paragraphs: [
            "Check month and year consistency, overlapping freelance work and education dates. A clear timeline earns more trust than a crowded document designed to hide a pause.",
          ],
          checklist: [
            "No contradictory dates",
            "No fake employer or title",
            "No unsupported metrics",
            "Final file follows the posting",
          ],
        },
      ]}
    />
  );
}
