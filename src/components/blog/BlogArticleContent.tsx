import { Children, cloneElement, isValidElement, type ComponentType, type ReactElement, type ReactNode } from "react";

function textContent(node: ReactNode): string {
  return Children.toArray(node)
    .map((child) => (isValidElement<{ children?: ReactNode }>(child) ? textContent(child.props.children) : typeof child === "string" || typeof child === "number" ? String(child) : ""))
    .join("")
    .trim();
}

function transformHeadings(node: ReactNode, usedIds: Set<string>): ReactNode {
  return Children.map(node, (child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return child;
    const children = transformHeadings(child.props.children, usedIds);
    if (child.type !== "h2" && child.type !== "h3") return cloneElement(child, undefined, children);

    const baseId = textContent(child.props.children)
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "") || "secao";
    let id = baseId;
    let suffix = 2;
    while (usedIds.has(id)) id = `${baseId}-${suffix++}`;
    usedIds.add(id);
    return cloneElement(child as ReactElement<Record<string, unknown>>, { id }, children);
  });
}

export default function BlogArticleContent({ Content }: { Content: ComponentType }) {
  return <>{transformHeadings(<Content />, new Set<string>())}</>;
}
