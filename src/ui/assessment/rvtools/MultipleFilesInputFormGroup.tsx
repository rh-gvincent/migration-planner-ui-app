import { FormFieldHelperText } from "@openshift-migration-advisor/shared-components";
import {
  Button,
  ExpandableSection,
  FormGroup,
  Label,
  Progress,
  ProgressMeasureLocation,
  ProgressSize,
  Truncate,
} from "@patternfly/react-core";
import {
  CheckCircleIcon,
  ExclamationCircleIcon,
  FileIcon,
  InProgressIcon,
  RhUiTrashIcon,
  RhUiUploadIcon,
} from "@patternfly/react-icons";
import React, { useEffect, useRef, useState } from "react";
import { useController, useFormContext } from "react-hook-form";

import {
  MAX_RVTOOLS_FILES,
  RVTOOLS_ACCEPT,
  RVTOOLS_MAX_FILE_BYTES,
} from "./constants";
import {
  formatRvtoolsBackendErrorMessage,
  formatRvtoolsFileSize,
} from "./formatters";
import {
  dropzoneStyle,
  dropzoneTextStyle,
  hiddenInputStyle,
  stagedFileActionsStyle,
  stagedFileCompleteIconStyle,
  stagedFileMetaStyle,
  stagedFileNameStyle,
  stagedFilePercentStyle,
  stagedFileProgressStyle,
  stagedFileRowStyle,
  stagedFilesListStyle,
  stagedFilesPanelStyle,
  stagedFilesToolbarIconStyle,
  stagedFilesToolbarToggleStyle,
} from "./styles";
import type { RvtoolsFileState, RvtoolsStagedFile } from "./types";
import { isAllowedRvtoolsExtension } from "./validation";

const newStagedId = (): string =>
  typeof crypto !== "undefined" && crypto.randomUUID
    ? crypto.randomUUID()
    : `staged-${Date.now()}-${Math.random()}`;

export interface MultipleFilesInputFormGroupProps {
  id: string;
  name: string;
  label: React.ReactNode;
  description: React.ReactNode;
  isRequired?: boolean;
  isDisabled?: boolean;
  accept?: string;
  maxFiles?: number;
  fileResults?: RvtoolsFileState[];
  onClearError?: () => void;
}

export const MultipleFilesInputFormGroup: React.FC<
  MultipleFilesInputFormGroupProps
> = ({
  id,
  name,
  label,
  description,
  isRequired = false,
  isDisabled = false,
  accept = RVTOOLS_ACCEPT,
  maxFiles = MAX_RVTOOLS_FILES,
  fileResults = [],
  onClearError,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isStagedFilesExpanded, setIsStagedFilesExpanded] = useState(true);
  const [RVToolsFiles, setRVToolsFiles] = useState<RvtoolsStagedFile[]>([]);
  const [filePickerError, setFilePickerError] = useState("");
  const methods = useFormContext();
  const {
    field,
    fieldState: { error },
  } = useController({ name, control: methods.control });
  const files = RVToolsFiles.map((entry) => entry.file);
  const previousFilesRef = useRef<File[]>([]);
  const isTouched = methods.formState.touchedFields[name] as
    boolean | undefined;
  const showValidationError =
    error && (isTouched || methods.formState.isSubmitted);

  useEffect(() => {
    const filesChanged =
      files.length !== previousFilesRef.current.length ||
      files.some((file, index) => file !== previousFilesRef.current[index]);
    if (!filesChanged) {
      return;
    }
    previousFilesRef.current = files;
    field.onChange(files);
  }, [field, files]);

  const addFiles = (newFiles: File[]): void => {
    if (isDisabled) {
      return;
    }

    onClearError?.();
    setFilePickerError("");

    const remainingSlots = maxFiles - RVToolsFiles.length;
    if (remainingSlots <= 0) {
      setFilePickerError(`You can upload up to ${maxFiles} files.`);
      return;
    }

    const accepted = newFiles.slice(0, remainingSlots);
    const entries: RvtoolsStagedFile[] = [];

    for (const file of accepted) {
      if (!isAllowedRvtoolsExtension(file.name)) {
        setFilePickerError(
          "Unsupported file format. Please select XLSX or XLS files.",
        );
        continue;
      }
      if (file.size > RVTOOLS_MAX_FILE_BYTES) {
        setFilePickerError("The file is too big. Select a file up to 50 MiB.");
        continue;
      }
      if (
        RVToolsFiles.some(
          (staged) =>
            staged.file.name === file.name && staged.file.size === file.size,
        )
      ) {
        continue;
      }

      entries.push({
        id: newStagedId(),
        file,
        status: "staging",
        progress: 0,
      });
    }

    if (entries.length > 0) {
      setRVToolsFiles((current) => [...current, ...entries]);
    }

    if (newFiles.length > remainingSlots && entries.length === 0) {
      setFilePickerError(
        `Only ${remainingSlots} more file${remainingSlots === 1 ? "" : "s"} can be added (maximum ${maxFiles}).`,
      );
    }

    field.onBlur();
  };

  const removeFile = (id: string): void => {
    const next = RVToolsFiles.filter((entry) => entry.id !== id);
    if (next.length === 0) {
      setRVToolsFiles([]);
      setFilePickerError("");
      return;
    }

    onClearError?.();
    setRVToolsFiles(next);
    setFilePickerError("");
  };

  const isRowComplete = (fileStatus: string, progress: number): boolean =>
    fileStatus === "valid" ||
    fileStatus === "invalid" ||
    (fileStatus === "staged" && progress >= 100);

  return (
    <FormGroup label={label} isRequired={isRequired} fieldId={id}>
      {description}

      <section
        className={dropzoneStyle}
        aria-label="RVTools file drop zone"
        onDragOver={(event) => {
          event.preventDefault();
          event.stopPropagation();
        }}
        onDrop={(event) => {
          event.preventDefault();
          event.stopPropagation();
          addFiles(Array.from(event.dataTransfer.files ?? []));
        }}
      >
        <RhUiUploadIcon aria-hidden />
        <div className={dropzoneTextStyle}>
          <div>Drag and drop files here or</div>
          <div>
            Accepted file types:{" "}
            {accept.replaceAll(".", "").replaceAll(",", ", ")}. Up to {maxFiles}{" "}
            files.
          </div>
        </div>
        <Button
          type="button"
          variant="secondary"
          onClick={() => fileInputRef.current?.click()}
          isDisabled={isDisabled || RVToolsFiles.length >= maxFiles}
        >
          Select files
        </Button>
        <input
          ref={(element) => {
            fileInputRef.current = element;
            field.ref(element);
          }}
          id={id}
          name={field.name}
          className={hiddenInputStyle}
          type="file"
          accept={accept}
          multiple
          onBlur={field.onBlur}
          onChange={(event) => {
            addFiles(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
          disabled={isDisabled}
        />
      </section>

      {filePickerError ? (
        <FormFieldHelperText errorMessage={filePickerError} />
      ) : null}
      {!filePickerError ? (
        <FormFieldHelperText
          errorMessage={
            showValidationError && typeof error?.message === "string"
              ? error.message
              : undefined
          }
        />
      ) : null}

      {RVToolsFiles.length > 0 ? (
        <ExpandableSection
          className={stagedFilesPanelStyle}
          toggleContent={
            <span className={stagedFilesToolbarToggleStyle}>
              <CheckCircleIcon
                className={stagedFilesToolbarIconStyle}
                aria-hidden
              />
              {RVToolsFiles.length} of {maxFiles} files selected
            </span>
          }
          isExpanded={isStagedFilesExpanded}
          onToggle={(_event, expanded) => {
            setIsStagedFilesExpanded(expanded);
          }}
        >
          <div
            className={stagedFilesListStyle}
            aria-label="Selected RVTools files"
          >
            {RVToolsFiles.map((staged) => {
              const uploadResult = fileResults.find(
                (result) =>
                  result.file.name === staged.file.name &&
                  result.file.size === staged.file.size,
              );
              const displayStatus = uploadResult
                ? uploadResult.status === "pending"
                  ? "queued"
                  : uploadResult.status
                : staged.status;
              const progress = uploadResult?.progress ?? staged.progress;
              const errorMessage =
                uploadResult?.status === "invalid" && uploadResult.errorMessage
                  ? formatRvtoolsBackendErrorMessage(uploadResult.errorMessage)
                  : staged.errorMessage;
              const isComplete = isRowComplete(displayStatus, progress);
              const progressVariant =
                uploadResult?.status === "invalid"
                  ? "danger"
                  : uploadResult?.status === "valid"
                    ? "success"
                    : undefined;

              return (
                <div key={staged.id} className={stagedFileRowStyle}>
                  <div className={stagedFileMetaStyle}>
                    <FileIcon aria-hidden />
                    <span className={stagedFileNameStyle}>
                      <Truncate content={staged.file.name} />
                      <span> {displayStatus}</span>
                      <span> {formatRvtoolsFileSize(staged.file.size)}</span>
                    </span>
                  </div>
                  <div className={stagedFileActionsStyle}>
                    <span className={stagedFilePercentStyle}>{progress}%</span>
                    {displayStatus === "invalid" ? (
                      <ExclamationCircleIcon aria-label="Invalid" />
                    ) : isComplete ? (
                      <CheckCircleIcon
                        className={stagedFileCompleteIconStyle}
                        aria-label="Ready"
                      />
                    ) : displayStatus === "processing" ? (
                      <InProgressIcon aria-label="Processing" />
                    ) : displayStatus === "queued" ? (
                      <Label color="grey">Waiting</Label>
                    ) : null}
                    <Button
                      type="button"
                      variant="plain"
                      aria-label={`Remove ${staged.file.name}`}
                      onClick={() => removeFile(staged.id)}
                      isDisabled={
                        isDisabled ||
                        displayStatus === "processing" ||
                        displayStatus === "queued"
                      }
                    >
                      <RhUiTrashIcon />
                    </Button>
                  </div>
                  <div className={stagedFileProgressStyle}>
                    <Progress
                      value={progress}
                      aria-label={`Upload progress for ${staged.file.name}`}
                      size={ProgressSize.sm}
                      variant={progressVariant}
                      measureLocation={ProgressMeasureLocation.none}
                      hideStatusIcon
                    />
                  </div>
                  {errorMessage ? (
                    <FormFieldHelperText errorMessage={errorMessage} />
                  ) : null}
                </div>
              );
            })}
          </div>
        </ExpandableSection>
      ) : null}
    </FormGroup>
  );
};

MultipleFilesInputFormGroup.displayName = "MultipleFilesInputFormGroup";

export default MultipleFilesInputFormGroup;
