import { getAdminToken, isAdminTokenExpired } from "@/lib/admin-auth";
import type { AdminApiError } from "../types";

export async function adminRequest<T>(path: string, init?: RequestInit): Promise<T> {
  const token = getAdminToken();
  if (!token || isAdminTokenExpired(token)) {
    const error = new Error("expired") as AdminApiError;
    error.status = 401;
    throw error;
  }

  const headers = new Headers(init?.headers ?? {});
  headers.set("Authorization", `Bearer ${token}`);

  if (init?.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`/api${path}`, {
    ...init,
    headers,
    cache: "no-store",
  });

  if (response.status === 401) {
    const error = new Error("unauthorized") as AdminApiError;
    error.status = 401;
    throw error;
  }

  if (!response.ok) {
    const error = new Error("request_failed") as AdminApiError;
    error.status = response.status;
    throw error;
  }

  return (await response.json()) as T;
}

export async function deleteCandidate(id: string): Promise<{ success: boolean }> {
  return adminRequest<{ success: boolean }>(`/admin/candidates/${id}`, {
    method: "DELETE",
  });
}

export async function deleteTransaction(paymentId: string): Promise<{ success: boolean }> {
  return adminRequest<{ success: boolean }>(`/admin/transactions/${paymentId}`, {
    method: "DELETE",
  });
}

export async function deleteLead(email: string): Promise<{ success: boolean }> {
  return adminRequest<{ success: boolean }>(`/admin/leads/${email}`, {
    method: "DELETE",
  });
}
