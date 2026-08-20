import { renderToStaticMarkup } from "react-dom/server";
import EditorialFooter from "./EditorialFooter";

describe("EditorialFooter", () => {
  // Feature: seo-media-portal-foundation, Property 2: Editorial Footer Contains No Commercial Content
  it("contains institutional content without commercial destinations", () => {
    const markup = renderToStaticMarkup(<EditorialFooter />).toLocaleLowerCase();
    expect(markup).not.toMatch(/href="[^"]*\/(canvas|precos|pedido|checkout)/);
    expect(markup).not.toMatch(/comprar|assinar|preço|acessar o applin/);
    expect(markup).toContain("política editorial");
    expect(markup).toContain("redes sociais");
  });
});
