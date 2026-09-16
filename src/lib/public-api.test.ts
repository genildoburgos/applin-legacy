import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import {
  createPublicResume,
  createPublicCheckout,
  getPublicOrderStatus,
} from "./public-api";

describe("Public API Client Contract (public-api.ts)", () => {
  const originalFetch = global.fetch;
  const originalEnvUrl = process.env.NEXT_PUBLIC_API_URL;

  beforeEach(() => {
    vi.restoreAllMocks();
    process.env.NEXT_PUBLIC_API_URL = "https://api.applin.com.br";
  });

  afterEach(() => {
    global.fetch = originalFetch;
    process.env.NEXT_PUBLIC_API_URL = originalEnvUrl;
  });

  describe("Configuration validation", () => {
    it("should throw a clear error when NEXT_PUBLIC_API_URL is missing", async () => {
      delete process.env.NEXT_PUBLIC_API_URL;
      await expect(getPublicOrderStatus("123")).rejects.toThrow(
        "NEXT_PUBLIC_API_URL não está configurada."
      );
    });
  });

  describe("createPublicResume", () => {
    it("should build multipart FormData and send POST request", async () => {
      const mockResponse = { resumeId: "res_123", status: "processing" };
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      global.fetch = fetchMock;

      const dummyFile = new File(["dummy content"], "curriculo.pdf", {
        type: "application/pdf",
      });

      const result = await createPublicResume({
        email: "test@example.com",
        file: dummyFile,
        jobDescription: "Vaga React Sênior",
      });

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0];
      expect(calledUrl).toBe("https://api.applin.com.br/v1/products/applin/resumes");
      expect(calledInit.method).toBe("POST");
      expect(calledInit.body).toBeInstanceOf(FormData);
      expect(result).toEqual(mockResponse);
    });
  });

  describe("createPublicCheckout", () => {
    it("should send JSON payload for checkout creation", async () => {
      const mockResponse = {
        initPoint: "https://mercadopago.com/checkout/123",
        preferenceId: "pref_123",
        orderId: "ord_123",
      };
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockResponse,
      });
      global.fetch = fetchMock;

      const checkoutPayload = {
        email: "buyer@example.com",
        resumeId: "res_123",
        serviceIds: ["review-ats", "ai-rewrite"],
        returnUrl: "https://applin.com.br/checkout/success",
      };

      const result = await createPublicCheckout(checkoutPayload);

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl, calledInit] = fetchMock.mock.calls[0];
      expect(calledUrl).toBe("https://api.applin.com.br/v1/products/applin/billing/checkout");
      expect(calledInit.method).toBe("POST");
      expect(JSON.parse(calledInit.body as string)).toEqual(checkoutPayload);
      expect(calledInit.headers["Content-Type"]).toBe("application/json");
      expect(result).toEqual(mockResponse);
    });
  });

  describe("getPublicOrderStatus", () => {
    it("should encode orderId in GET request", async () => {
      const mockStatus = {
        status: "paid",
        isMicroSaas: true,
        productStatus: "completed",
        amount: 49.9,
      };
      const fetchMock = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => mockStatus,
      });
      global.fetch = fetchMock;

      const result = await getPublicOrderStatus("order#123/special");

      expect(fetchMock).toHaveBeenCalledTimes(1);
      const [calledUrl] = fetchMock.mock.calls[0];
      expect(calledUrl).toBe("https://api.applin.com.br/v1/products/applin/billing/orders/order%23123%2Fspecial");
      expect(result).toEqual(mockStatus);
    });
  });

  describe("Error handling", () => {
    it("should extract error message string from response payload", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 400,
        json: async () => ({ message: "Email inválido fornecido." }),
      });

      await expect(
        createPublicCheckout({
          email: "invalido",
          resumeId: "123",
          serviceIds: [],
          returnUrl: "https://applin.com.br",
        })
      ).rejects.toThrow("Email inválido fornecido.");
    });

    it("should join array of error messages from response payload", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 422,
        json: async () => ({ message: ["Campo obrigatório", "Formato inválido"] }),
      });

      await expect(getPublicOrderStatus("invalid")).rejects.toThrow(
        "Campo obrigatório, Formato inválido"
      );
    });

    it("should fallback to HTTP status code when payload is not JSON", async () => {
      global.fetch = vi.fn().mockResolvedValue({
        ok: false,
        status: 500,
        json: async () => {
          throw new Error("Invalid JSON");
        },
      });

      await expect(getPublicOrderStatus("500-error")).rejects.toThrow(
        "Não foi possível concluir a solicitação (500)."
      );
    });
  });
});
