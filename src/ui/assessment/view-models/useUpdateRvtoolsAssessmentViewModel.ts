import { useInjection } from "@openshift-migration-advisor/ioc";
import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from "react";
import { useNavigate } from "react-router-dom";
import { useAsyncFn } from "react-use";

import { Symbols } from "../../../config/Dependencies";
import type { IAssessmentsStore } from "../../../data/stores/interfaces/IAssessmentsStore";
import type { IJobsStore } from "../../../data/stores/interfaces/IJobsStore";
import {
  JOB_POLLING_INTERVAL,
  TERMINAL_JOB_STATUSES,
} from "../../../data/stores/JobsStore";
import { isNameError } from "../../../lib/common/ErrorParser";
import { getRvtoolsJobProgressValue } from "../rvtools/jobProgress";
import type { RvtoolsFileState } from "../rvtools/types";
import type { UpdateRvtoolsAssessmentFormValues } from "../views/create-rvtools/types";

export interface UpdateRVToolsAssessmentViewModel {
  isOpen: boolean;
  openRVtoolAssessmentModal: () => void;
  closeRVtoolAssessmentModal: () => void;
  onSubmit: (payload: UpdateRvtoolsAssessmentFormValues) => void;
  onCancel: () => void;
  onClearError: () => void;
  isLoading: boolean;
  error: Error | null;
  files: RvtoolsFileState[];
}

export const useUpdateRVToolsAssessmentViewModel = (
  assessmentId: string | undefined,
): UpdateRVToolsAssessmentViewModel => {
  const navigate = useNavigate();
  const assessmentsStore = useInjection<IAssessmentsStore>(
    Symbols.AssessmentsStore,
  );
  const jobsStore = useInjection<IJobsStore>(Symbols.JobsStore);
  const jobState = useSyncExternalStore(
    jobsStore.subscribe.bind(jobsStore),
    jobsStore.getSnapshot.bind(jobsStore),
  );
  const [isOpen, setIsOpen] = useState(false);
  const [files, setFiles] = useState<Record<string, RvtoolsFileState>>({});

  const [submitState, submit] = useAsyncFn(
    async ({ files: selectedFiles }: UpdateRvtoolsAssessmentFormValues) => {
      if (!assessmentId) {
        throw new Error("The assessment could not be identified.");
      }
      jobsStore.clearCreateError();
      const job = await jobsStore.appendRvtoolsToAssessment(
        assessmentId,
        selectedFiles,
      );
      if (job) {
        jobsStore.startPolling(JOB_POLLING_INTERVAL);
      }
    },
    [jobsStore],
  );

  const onSubmit = useCallback(
    (payload: UpdateRvtoolsAssessmentFormValues): void => {
      const initialFiles: Record<string, RvtoolsFileState> = {};
      payload.files.forEach((file, index) => {
        initialFiles[String(index)] = {
          file,
          status: "pending",
          progress: 0,
        };
      });
      setFiles(initialFiles);
      void submit(payload);
    },
    [submit],
  );

  const resetInitialState = (): void => {
    setFiles({});
  };

  const openRVtoolAssessmentModal = useCallback((): void => {
    resetInitialState();
    setIsOpen(true);
  }, []);

  const closeRVtoolAssessmentModal = useCallback((): void => {
    resetInitialState();
    setIsOpen(false);
  }, []);

  const onCancel = useCallback((): void => {
    void jobsStore.cancelRVToolsJob();
    closeRVtoolAssessmentModal();
  }, [jobsStore, closeRVtoolAssessmentModal]);

  const onClearError = useCallback((): void => {
    resetInitialState();
    jobsStore.clearCreateError();
    jobsStore.clearRvtoolsUploadResults();
  }, [jobsStore]);

  useEffect(() => {
    const uploadResults = jobState.rvtoolsUpload?.results;
    if (!uploadResults) {
      return;
    }

    setFiles((current) => {
      const next = { ...current };

      uploadResults.forEach((result, index) => {
        const key = String(index);
        const previous = next[key];
        if (!previous) {
          return;
        }

        next[key] = {
          ...previous,
          status: result.status,
          progress: jobState.currentJob
            ? getRvtoolsJobProgressValue(jobState.currentJob.status)
            : 0,
          errorMessage: result.errorMessage,
        };
      });

      return next;
    });
  }, [jobState.currentJob, jobState.rvtoolsUpload]);

  const fileResults = useMemo(
    (): RvtoolsFileState[] => Object.values(files),
    [files],
  );

  const error = useMemo((): Error | null => {
    if (jobState.createError && !isNameError(jobState.createError)) {
      return jobState.createError;
    }

    return null;
  }, [jobState.createError]);

  const refreshAfterAppend = useCallback(async () => {
    if (!assessmentId) {
      return;
    }

    try {
      await assessmentsStore.get(assessmentId);
    } catch (e) {
      console.error(e);
    }
  }, [assessmentId, assessmentsStore]);

  useEffect(() => {
    const { currentJob } = jobState;

    if (!currentJob) return;

    if (!TERMINAL_JOB_STATUSES.includes(currentJob.status)) {
      return;
    }

    jobsStore.stopPolling();

    const jobHasError =
      currentJob.status === "cancelled" || currentJob.status === "failed";
    if (jobHasError) {
      return;
    }

    refreshAfterAppend();
    closeRVtoolAssessmentModal();
    jobsStore.reset();
  }, [
    jobState,
    jobsStore,
    navigate,
    closeRVtoolAssessmentModal,
    refreshAfterAppend,
  ]);

  const isJobProcessing = Boolean(
    jobState.currentJob &&
    !TERMINAL_JOB_STATUSES.includes(jobState.currentJob.status),
  );

  return {
    isOpen,
    openRVtoolAssessmentModal,
    closeRVtoolAssessmentModal,
    onCancel,
    onSubmit,
    onClearError,
    isLoading:
      jobState.isCreating ||
      (jobState.currentJob === null && submitState.loading) ||
      isJobProcessing,
    error,
    files: fileResults,
  };
};
