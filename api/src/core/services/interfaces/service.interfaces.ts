import type { MaterialType, PlanId } from "../catalog/plan.catalog";
import type { MaterialTelemetry } from "./telemetry.interfaces";

export type KitStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";
export type MaterialStatus = "PENDING" | "PROCESSING" | "COMPLETED" | "FAILED";

export const KIT_ARTIFACT_CONTENT_TYPES = {
  PDF: 'application/pdf',
  DOCX: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  JSON: 'application/json',
} as const;

export type KitArtifactType = keyof typeof KIT_ARTIFACT_CONTENT_TYPES;
export type KitArtifactContentType = (typeof KIT_ARTIFACT_CONTENT_TYPES)[KitArtifactType];

export interface MaterialRecord {
  status: MaterialStatus;
  artifactType?: KitArtifactType;
  contentType?: KitArtifactContentType;
  schemaVersion?: number;
  s3Key: string | null;
  generatedAt: number | null;
  error: string | null;
  telemetry?: MaterialTelemetry;
}
export interface KitArtifactRecord {
  artifactType: KitArtifactType;
  contentType: KitArtifactContentType;
  schemaVersion: number;
  s3Key: string;
  generatedAt: number;
}
export interface KitRecord {
  kitId: string;
  serviceId: PlanId;
  resumeId: string;
  userId: string;
  targetLanguage?: 'pt' | 'en' | 'es';
  status: KitStatus;
  materials: Record<string, MaterialRecord>;
  artifacts?: Record<string, KitArtifactRecord>;
  createdAt: number;
  updatedAt: number;
  orderId?: string;
  sourceKitId?: string;
  jobDescription?: string;
  anonymizedAt?: number;
}
export type DeliveryFailureStatus =
  | "PENDING"
  | "RETRYING"
  | "RESOLVED"
  | "ABANDONED";
export interface DeliveryFailureRecord {
  /** DynamoDB partition key. The table schema uses `id`. */
  id: string;
  failureId: string;
  serviceInstanceId: string;
  orderId: string;
  userId: string;
  serviceId: PlanId;
  failedMaterials: MaterialType[];
  error: string;
  retryCount: number;
  lastRetryAt: number | null;
  createdAt: number;
  resolvedAt: number | null;
  status: DeliveryFailureStatus;
}
