import type {
  RvtoolsUploadOutcomeContext,
  RvtoolsUploadOutcomeSummary,
} from "../../../data/stores/interfaces/IRvtoolsReportPersistenceStore";

export type { RvtoolsPendingUploadBatch } from "../../../data/stores/rvtoolsLocalPersistence";
export type { RvtoolsUploadOutcomeContext, RvtoolsUploadOutcomeSummary };

export const buildAppendRvtoolsToastMessage = (
  summary: RvtoolsUploadOutcomeSummary,
): { variant: "success" | "warning"; message: string } | null => {
  const { validFileNames, invalidResults, attemptedCount } = summary;
  if (attemptedCount === 0) {
    return null;
  }
  if (invalidResults.length > 0) {
    return null;
  }
  if (validFileNames.length > 0) {
    return {
      variant: "success",
      message:
        validFileNames.length === 1
          ? "1 file added to this assessment. Results updated."
          : `${validFileNames.length} files added to this assessment. Results updated.`,
    };
  }
  return null;
};
