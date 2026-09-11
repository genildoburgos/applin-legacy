import { ChevronDown } from "lucide-react";

interface BlogHubFaqProps {
  items: readonly { question: string; answer: string }[];
}

export default function BlogHubFaq({ items }: BlogHubFaqProps) {
  if (!items.length) return null;
  return (
    <section className="border-t border-border pt-10" aria-labelledby="blog-hub-faq-title">
      <h2 id="blog-hub-faq-title" className="text-2xl font-bold tracking-tight text-foreground">Dúvidas frequentes</h2>
      <div className="mt-5 divide-y divide-border rounded-xl border border-border">
        {items.map((item) => (
          <details key={item.question} className="group p-5">
            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-base font-semibold text-foreground marker:hidden group-open:text-primary">
              <span>{item.question}</span>
              <ChevronDown className="h-5 w-5 shrink-0 text-muted-foreground transition-transform duration-200 group-open:rotate-180 group-open:text-primary" aria-hidden="true" />
            </summary>
            <p className="mt-3 max-w-3xl text-base leading-7 text-muted-foreground">{item.answer}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
