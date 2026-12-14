import { FormFieldHelperText } from "@openshift-migration-advisor/shared-components";
import {
  FormGroup,
  MultipleFileUpload,
  MultipleFileUploadMain,
  MultipleFileUploadStatus,
  MultipleFileUploadStatusItem,
} from "@patternfly/react-core";
import { RhUiUploadIcon } from "@patternfly/react-icons";
import React from "react";
import type { FieldPathByValue, FieldValues } from "react-hook-form";
import { useController, useFormContext } from "react-hook-form";

import { getFileKey } from "./fileKey";
import type { FileStatus } from "./types";

type DropzoneAccept = NonNullable<
  React.ComponentProps<typeof MultipleFileUpload>["dropzoneProps"]
>["accept"];

export interface MultipleFilesInputFormGroupProps<
  TFieldValues extends FieldValues,
> {
  id: string;
  name: FieldPathByValue<TFieldValues, File[]>;
  label: React.ReactNode;
  description: React.ReactNode;
  isRequired?: boolean;
  isDisabled?: boolean;
  accept?: DropzoneAccept;
  filesStatusByKey?: Record<string, FileStatus>;
  onClearError?: () => void;
  onFileRemoved?: (file: File) => void;
}

export const MultipleFilesInputFormGroup = <TFieldValues extends FieldValues>({
  id,
  name,
  label,
  description,
  isRequired = false,
  isDisabled = false,
  accept,
  filesStatusByKey = {},
  onClearError,
  onFileRemoved,
}: MultipleFilesInputFormGroupProps<TFieldValues>): React.ReactElement => {
  const methods = useFormContext<TFieldValues>();
  const {
    field,
    fieldState: { error, isTouched },
  } = useController<TFieldValues, FieldPathByValue<TFieldValues, File[]>>({
    name,
    control: methods.control,
  });
  const files = (field.value ?? []) as File[];
  const showValidationError =
    error && (isTouched || methods.formState.isSubmitted);

  const addFiles = (newFiles: File[]): void => {
    if (isDisabled) {
      return;
    }

    const selected = new Set(
      files.map((file) => getFileKey(file.name, file.size)),
    );
    const entries = newFiles.filter((file) => {
      const key = getFileKey(file.name, file.size);
      if (selected.has(key)) {
        return false;
      }
      selected.add(key);
      return true;
    });

    if (entries.length > 0) {
      onClearError?.();
      field.onChange([...files, ...entries]);
    }

    field.onBlur();
  };

  const removeFile = (fileToRemove: File): void => {
    onClearError?.();
    onFileRemoved?.(fileToRemove);
    field.onChange(files.filter((file) => file !== fileToRemove));
  };

  const completedFileCount = files.filter((file) => {
    const status = filesStatusByKey[getFileKey(file.name, file.size)]?.status;
    return status === "valid" || status === "invalid";
  }).length;
  const hasInvalidFiles = files.some(
    (file) =>
      filesStatusByKey[getFileKey(file.name, file.size)]?.status === "invalid",
  );
  const allFilesAreValid =
    files.length > 0 &&
    files.every(
      (file) =>
        filesStatusByKey[getFileKey(file.name, file.size)]?.status === "valid",
    );
  const statusToggleIcon = hasInvalidFiles
    ? "danger"
    : allFilesAreValid
      ? "success"
      : "inProgress";
  const acceptedFileTypes = accept
    ? [...new Set(Object.values(accept).flat())]
    : [];
  const acceptedFileTypesLabel = acceptedFileTypes
    .map((extension) => extension.replace(/^\./, ""))
    .join(", ");

  return (
    <FormGroup label={label} isRequired={isRequired} fieldId={id}>
      {description}

      <MultipleFileUpload
        id={id}
        aria-label="File drop zone"
        onFileDrop={(_event, droppedFiles) => addFiles(droppedFiles)}
        dropzoneProps={{
          disabled: isDisabled,
          accept,
          onDropRejected: (rejections) => {
            const hasUnsupportedFile = rejections.some(({ errors }) =>
              errors.some(
                (dropError) => dropError.code === "file-invalid-type",
              ),
            );
            if (hasUnsupportedFile) {
              methods.setError(name, {
                type: "validate",
                message: acceptedFileTypesLabel
                  ? `Unsupported file format. Please select one of the accepted file types: ${acceptedFileTypesLabel}.`
                  : "Unsupported file format.",
              });
            }
            field.onBlur();
          },
        }}
      >
        <MultipleFileUploadMain
          titleIcon={<RhUiUploadIcon aria-hidden />}
          titleText="Drag and drop files here"
          titleTextSeparator="or"
          browseButtonText="Select files"
          isUploadButtonHidden={isDisabled}
          infoText={
            acceptedFileTypesLabel
              ? `Accepted file types: ${acceptedFileTypesLabel}.`
              : undefined
          }
        />
        {files.length > 0 && (
          <MultipleFileUploadStatus
            statusToggleText={`${completedFileCount} of ${files.length} files uploaded`}
            statusToggleIcon={statusToggleIcon}
            aria-label="Selected files"
          >
            {files.map((file, index) => {
              const fileKey = getFileKey(file.name, file.size);
              const fileStatus = filesStatusByKey[fileKey];
              const progressHelperTextId = `${id}-progress-help-${index}`;
              return (
                <MultipleFileUploadStatusItem
                  file={file}
                  key={fileKey}
                  buttonAriaLabel={`Remove ${file.name}`}
                  onClearClick={() => {
                    if (!isDisabled) {
                      removeFile(file);
                    }
                  }}
                  customFileHandler={() => undefined}
                  progressValue={fileStatus?.progress ?? 0}
                  progressVariant={
                    fileStatus?.status === "invalid"
                      ? "danger"
                      : fileStatus?.status === "valid"
                        ? "success"
                        : undefined
                  }
                  progressAriaLabel={`Upload progress for ${file.name}`}
                  progressAriaDescribedBy={
                    fileStatus?.errorMessage ? progressHelperTextId : undefined
                  }
                  progressHelperText={
                    fileStatus?.errorMessage ? (
                      <span id={progressHelperTextId}>
                        {fileStatus.errorMessage}
                      </span>
                    ) : undefined
                  }
                />
              );
            })}
          </MultipleFileUploadStatus>
        )}
      </MultipleFileUpload>

      <FormFieldHelperText
        errorMessage={
          showValidationError && typeof error?.message === "string"
            ? error.message
            : undefined
        }
      />
    </FormGroup>
  );
};
