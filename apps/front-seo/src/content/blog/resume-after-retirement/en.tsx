import { EnDraftContent } from "../InternationalDraftContent";
export default function ResumeAfterRetirementEn() {
  return (
    <EnDraftContent
      answer="A resume after retirement should explain what you can contribute now, not defend the decision to retire. Lead with the target role, recent consulting, volunteering, training or part-time work, and state availability clearly. Older experience can support the story when it is relevant."
      relatedHref="/en/blog/what-is-an-ats-resume"
      relatedLabel="resume guide for older workers"
      sections={[
        {
          heading: "Name the work you are seeking",
          paragraphs: [
            "Part-time, contract and full-time applications need different signals. Put the target title and availability in the summary so the reader does not have to guess whether you want a seasonal, advisory or permanent role.",
          ],
          checklist: [
            "Target role",
            "Preferred schedule or availability",
            "Relevant recent activity",
            "Transferable strengths supported by examples",
          ],
        },
        {
          heading: "Turn the retirement period into context",
          paragraphs: [
            "Retirement itself is not a job and does not need a defensive paragraph. If you consulted, volunteered, studied, cared for family or ran a real project, list that activity with dates and facts. Share personal details only when they help explain professional availability.",
          ],
          before: "Retired and looking for anything.",
          after:
            "Retired operations manager returning to part-time work, with recent volunteer coordination and a target of customer-service support roles.",
        },
        {
          heading: "Use older experience selectively",
          paragraphs: [
            "A previous leadership role may be useful when the new job needs planning, safety, customer care or technical judgement. Keep the details that prove the requirement and summarise the rest. Do not erase dates or create a continuous employment story.",
          ],
          checklist: [
            "Keep relevant titles and employers",
            "Group repeated older roles when appropriate",
            "Explain current skills with recent evidence",
            "Match the level of responsibility to what you actually did",
          ],
        },
        {
          heading: "Prepare a short interview explanation",
          paragraphs: [
            "A resume can stay brief while your interview answer adds context: ‘I retired in 2021, then volunteered with a community programme. I am now available for part-time administrative work.’ Practise a calm, factual explanation rather than apologising for the gap.",
          ],
          before: "I have been retired for years but need a chance.",
          after:
            "After retiring in 2021, I completed a customer-service course and volunteered with appointment scheduling. I am now seeking part-time front-desk work.",
        },
        {
          heading: "Keep the file current",
          paragraphs: [
            "Review the resume for every vacancy. Update the summary, availability and first experience bullets, then check the employer's requested file type. The same document should not be sent unchanged to roles with different schedules or responsibilities.",
          ],
          checklist: [
            "Current phone and email",
            "Recent activity is dated",
            "Availability matches the posting",
            "No unsupported claims or unexplained personal data",
          ],
        },
      ]}
    />
  );
}
