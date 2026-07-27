import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { CandidatesTab } from "./CandidatesTab";
import type { UseAdminDashboardReturn } from "../types";

const dashboard = {
  filteredCandidates: [
    {
      id: "cand-1",
      userId: "anon_user@example.com",
      email: "user@example.com",
      createdAt: 1_700_000_000_000,
      updatedAt: 1_700_000_000_000,
      firstTouch: {
        utm_source: "telegram",
        utm_campaign: "story_publico_geral",
        utm_content: "texto_principal",
        landingPage: "/curriculo-com-ia",
        initialUrl: "https://applin.com.br/curriculo-com-ia",
        capturedAt: "2026-07-27T12:00:00.000Z",
        trafficType: "utm",
      },
    },
  ],
  searchCandidate: "",
  setSearchCandidate: vi.fn(),
  selectedRegistrationDate: null,
  setSelectedRegistrationDate: vi.fn(),
  registrationWindowDays: 7,
  setRegistrationWindowDays: vi.fn(),
  candCursor: null,
  loadingMoreCand: false,
  loadCandidates: vi.fn(),
  handleViewResumes: vi.fn(),
  formatDate: () => "27/07/2026",
  handleToggleWhatsappFollowUp: vi.fn(),
  candidateStats: {
    geoDistribution: {},
    registrationsOverTime: [],
    totalCandidates: 1,
  },
  handleDeleteCandidate: vi.fn(),
} as unknown as UseAdminDashboardReturn;

describe("CandidatesTab attribution badge", () => {
  it("shows the probable origin for anonymous generations", () => {
    render(<CandidatesTab dashboard={dashboard} />);

    expect(screen.getAllByText("Origem provável: Telegram").length).toBeGreaterThan(0);
  });
});
