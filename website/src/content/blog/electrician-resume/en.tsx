import { EnDraftContent } from "../InternationalDraftContent";
export default function ElectricianResumeEn() {
  return (
    <EnDraftContent
      answer="An electrician resume should distinguish installations, troubleshooting, maintenance and the environments where you worked. Name genuine licences or safety training, tools and systems, then tailor the experience to the target role. Do not turn a familiar electrical term into a claim about work you have not performed."
      relatedHref="/en/blog/what-is-an-ats-resume"
      relatedLabel="blue-collar resume guide"
      sections={[
        {
          heading: "Choose the electrical context",
          paragraphs: [
            "Residential, commercial and industrial work overlap, but the evidence is different. A residential role may emphasise wiring and service calls; an industrial role may need preventive maintenance, controls or plant equipment. Lead with the context that matches the posting.",
          ],
          checklist: [
            "Installation, service or maintenance",
            "Residential, commercial or industrial environment",
            "Systems, tools and equipment",
            "Troubleshooting or inspection routines",
          ],
        },
        {
          heading: "List credentials precisely",
          paragraphs: [
            "Add the real name of a course, licence or safety training, with its provider and status when relevant. Requirements vary by jurisdiction and employer. If a posting asks for a credential you do not hold, do not imply that experience is an equivalent.",
          ],
          before: "Electrician with safety knowledge.",
          after:
            "Electrician experienced in commercial service and panel troubleshooting; completed the documented course or licence in the completion year, if applicable.",
        },
        {
          heading: "Make technical bullets readable",
          paragraphs: [
            "Start with the task, name the system or environment, and close with the evidence you can explain. ‘Worked with electrical systems’ is too broad. A specific installation, inspection, repair or documentation routine gives the reader something to evaluate.",
          ],
          before: "Did electrical maintenance and repairs.",
          after:
            "Inspected distribution panels, recorded faults and supported corrective maintenance under the site's documented safety procedures.",
        },
        {
          heading: "Match the vacancy without stuffing",
          paragraphs: [
            "Underline terms such as conduit, controls, preventive maintenance or drawings only when they describe your work. Put the strongest matches in the summary and recent experience; a keyword list cannot substitute for evidence.",
          ],
          checklist: [
            "Use the posting's accurate job title",
            "Separate tools you used from tools you only know by name",
            "Keep safety claims specific",
            "Mention independent work as independent work",
          ],
        },
        {
          heading: "Finish with a technical review",
          paragraphs: [
            "Check dates, licence status, file readability and the difference between assisted and independently performed tasks. If the application asks for a portfolio, references or a form, provide those separately rather than crowding the resume.",
          ],
          checklist: [
            "Text can be selected in the PDF",
            "Codes and credentials are current and accurate",
            "Each bullet can be explained in an interview",
            "The first half-page reflects the target role",
          ],
        },
      ]}
    />
  );
}
