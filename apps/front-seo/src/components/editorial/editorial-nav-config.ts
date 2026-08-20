export interface NavItem {
  label: string;
  href: string;
  anchor?: string;
}

export const EDITORIAL_NAV_ITEMS: NavItem[] = [
  { label: "Início", href: "/" },
  { label: "Currículo", href: "#curriculo", anchor: "curriculo" },
  { label: "Carreira", href: "#carreira", anchor: "carreira" },
  { label: "Emprego", href: "#emprego", anchor: "emprego" },
  { label: "Profissões", href: "#profissoes", anchor: "profissoes" },
  { label: "Mercado de trabalho", href: "#mercado-de-trabalho", anchor: "mercado-de-trabalho" },
];
