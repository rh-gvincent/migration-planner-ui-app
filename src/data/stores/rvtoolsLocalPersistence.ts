import type { RvtoolsFileUploadResult } from "./JobsStore";

export type RvtoolsPendingUploadBatch = {
  /** Stable id for dismiss and review UI. */
  id: string;
  /** Files successfully processed in this upload attempt. */
  includedCount: number;
  attemptedCount: number;
  failures: RvtoolsFileUploadResult[];
  /** `created` on first partial create; `updated` after append batches. */
  context: "created" | "updated";
};

/** Session-only state; cleared on full page refresh. */
const pendingBatchesByAssessmentId = new Map<
  string,
  RvtoolsPendingUploadBatch[]
>();

/** Clears all in-memory RVTools persistence (for unit tests). */
export const clearRvtoolsPersistenceForTests = (): void => {
  pendingBatchesByAssessmentId.clear();
};

const createBatchId = (): string =>
  typeof crypto !== "undefined" && "randomUUID" in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;

const readPendingBatches = (
  assessmentId: string,
): RvtoolsPendingUploadBatch[] =>
  pendingBatchesByAssessmentId.get(assessmentId) ?? [];

export const appendRvtoolsPendingUploadBatch = (
  assessmentId: string,
  batch: Omit<RvtoolsPendingUploadBatch, "id"> & { id?: string },
): RvtoolsPendingUploadBatch => {
  const nextBatch: RvtoolsPendingUploadBatch = {
    ...batch,
    id: batch.id ?? createBatchId(),
  };
  pendingBatchesByAssessmentId.set(assessmentId, [
    ...readPendingBatches(assessmentId),
    nextBatch,
  ]);
  return nextBatch;
};

export const getRvtoolsPendingUploadBatches = (
  assessmentId: string,
): RvtoolsPendingUploadBatch[] => readPendingBatches(assessmentId);

export const getActiveRvtoolsPendingBatches = (
  assessmentId: string,
): RvtoolsPendingUploadBatch[] =>
  readPendingBatches(assessmentId).filter((batch) => batch.failures.length > 0);
