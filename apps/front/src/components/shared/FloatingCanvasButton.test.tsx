import { render, screen, fireEvent, act } from "@testing-library/react";
import { beforeEach, afterEach, describe, expect, it, vi } from "vitest";
import { FloatingCanvasButton } from "./FloatingCanvasButton";

vi.mock("next/navigation", () => ({
  usePathname: () => window.location.pathname,
}));

vi.mock("@/hooks/useSafeTranslation", () => ({
  useSafeTranslation: () => ({
    t: (key: string, options?: string | { defaultValue?: string }) => {
      const translations: Record<string, string> = {
        "miniChat.title": "Assistente Applin",
        "miniChat.status": "Online",
        "miniChat.botName": "Assistente Applin",
        "miniChat.userName": "Você",
        "miniChat.welcome": "Olá! Sou o assistente inteligente do Applin. Qual é o seu objetivo profissional hoje?",
        "miniChat.quickOptionsLabel": "Selecione uma opção para começar:",
        "miniChat.followUpsLabel": "Refinar objetivo",
        "miniChat.inputPlaceholder": "Digite sua mensagem aqui...",
        "miniChat.inputLabel": "Mensagem para o assistente",
        "miniChat.sendLabel": "Enviar mensagem",
        "miniChat.closeLabel": "Fechar chat",
        "miniChat.disclaimerPrefix": "Conteúdo gerado por IA. Leia nossa",
        "miniChat.privacyLink": "Política de Privacidade",
      };
      if (typeof options === "string") return options;
      if (translations[key]) return translations[key];
      return options?.defaultValue || key;
    },
    i18n: {
      getFixedT: () => (key: string, options?: { defaultValue?: string }) => {
        return options?.defaultValue || key;
      },
    },
  }),
}));

const { trackEventMock } = vi.hoisted(() => ({
  trackEventMock: vi.fn(),
}));

vi.mock("@/lib/analytics", () => ({
  trackEvent: trackEventMock,
}));

function triggerScroll(y: number) {
  window.scrollY = y;
  window.dispatchEvent(new Event("scroll"));
}

describe("FloatingCanvasButton", () => {
  beforeEach(() => {
    vi.useFakeTimers();
    window.scrollY = 0;
    trackEventMock.mockClear();
    window.history.pushState({}, "", "/");
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("is completely hidden when on hidden paths", () => {
    window.history.pushState({}, "", "/canvas");
    const { container } = render(<FloatingCanvasButton />);
    expect(container.firstChild).toBeNull();
  });

  it("renders and becomes visible only after scrolling past 300px", () => {
    render(<FloatingCanvasButton />);

    const buttonWrapper = screen.getByRole("button", { name: /Criar análise/i }).parentElement;
    expect(buttonWrapper).toHaveClass("opacity-0");

    act(() => {
      triggerScroll(100);
    });
    expect(buttonWrapper).toHaveClass("opacity-0");

    act(() => {
      triggerScroll(350);
    });
    expect(buttonWrapper).toHaveClass("opacity-100");
  });

  it("shows notification bubble after 3 seconds of being visible", () => {
    render(<FloatingCanvasButton />);

    act(() => {
      triggerScroll(350);
    });

    expect(screen.queryByText(/Olá! Como podemos te ajudar hoje\?/i)).toBeNull();

    act(() => {
      vi.advanceTimersByTime(3000);
    });

    expect(screen.getByText(/Olá! Como podemos te ajudar hoje\?/i)).toBeInTheDocument();
  });

  it("opens and closes the mini-chat popup when button is clicked", () => {
    render(<FloatingCanvasButton />);

    act(() => {
      triggerScroll(350);
    });

    const button = screen.getByRole("button", { name: /Criar análise/i });
    expect(screen.queryByRole("dialog")).toBeNull();

    fireEvent.click(button);
    expect(screen.getByRole("dialog")).toBeInTheDocument();

    expect(screen.getByText(/Qual é o seu objetivo profissional hoje\?/i)).toBeInTheDocument();

    const closeBtn = screen.getByRole("button", { name: /Fechar chat/i });
    fireEvent.click(closeBtn);
    expect(screen.queryByRole("dialog")).toBeNull();
  });
});
