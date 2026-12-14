import { yupResolver } from "@hookform/resolvers/yup";
import {
  Alert,
  Button,
  Content,
  ContentVariants,
  Form,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import React from "react";
import { FormProvider, useForm } from "react-hook-form";

import { RVTOOLS_ACCEPTED_MIME_TYPES } from "../../rvtools/constants";
import { MultipleFilesInputFormGroup } from "../../rvtools/MultipleFilesInputFormGroup";
import type { FileStatus } from "../../rvtools/types";
import type { UpdateRvtoolsAssessmentFormValues } from "./types";
import { updateRVToolValidationSchema } from "./validation";

export interface UpdateRvtoolsAssessmentModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
  onSubmit?: (payload: UpdateRvtoolsAssessmentFormValues) => void;
  onClearError?: () => void;
  onFileRemoved?: (file: File) => void;
  isLoading?: boolean;
  hasError?: boolean;
  errorMessage?: string;
  filesStatusByKey?: Record<string, FileStatus>;
}

const FORM_ID = "update-rvtools-assessment-form";

export const UpdateRvtoolsAssessmentModal: React.FC<
  UpdateRvtoolsAssessmentModalProps
> = ({
  isOpen,
  onCancel,
  onClose,
  onSubmit,
  onClearError,
  onFileRemoved,
  isLoading = false,
  hasError = false,
  errorMessage,
  filesStatusByKey = {},
}) => {
  const methods = useForm<UpdateRvtoolsAssessmentFormValues>({
    resolver: yupResolver(updateRVToolValidationSchema),
    mode: "onTouched",
    defaultValues: {
      files: [],
    },
  });
  const handleFormSubmit = (
    values: UpdateRvtoolsAssessmentFormValues,
  ): void => {
    onSubmit?.({
      files: values.files,
    });
  };

  return (
    <Modal variant="medium" isOpen={isOpen} onClose={onClose}>
      <ModalHeader title="Add RVTools files" />
      <ModalBody>
        <Stack hasGutter>
          {hasError && (
            <StackItem>
              <Alert
                variant="danger"
                isInline
                title="An error occurred while creating the assessment"
              >
                {errorMessage}
              </Alert>
            </StackItem>
          )}
          <StackItem>
            <FormProvider<UpdateRvtoolsAssessmentFormValues> {...methods}>
              <Form
                id={FORM_ID}
                noValidate
                onSubmit={(event) => {
                  void methods.handleSubmit(handleFormSubmit)(event);
                }}
              >
                <MultipleFilesInputFormGroup<UpdateRvtoolsAssessmentFormValues>
                  id="rvtools-files"
                  name="files"
                  label="RVTools files"
                  description={
                    <Content component={ContentVariants.p}>
                      Upload additional RVTools exports to include in this
                      assessment. Files that process successfully will be added
                      to this assessment and its results will be updated. Files
                      with errors will be excluded.
                    </Content>
                  }
                  isRequired
                  isDisabled={isLoading}
                  accept={RVTOOLS_ACCEPTED_MIME_TYPES}
                  filesStatusByKey={filesStatusByKey}
                  onClearError={onClearError}
                  onFileRemoved={onFileRemoved}
                />
              </Form>
            </FormProvider>
          </StackItem>
        </Stack>
      </ModalBody>
      <ModalFooter>
        <Button
          key="create"
          variant="primary"
          type="submit"
          form={FORM_ID}
          isDisabled={isLoading || !methods.formState.isValid}
          isLoading={isLoading}
        >
          Add files and update assessments
        </Button>
        <Button
          key="cancel"
          variant="link"
          onClick={() => {
            if (isLoading) {
              onCancel();
            } else {
              onClose();
            }
          }}
        >
          Cancel
        </Button>
      </ModalFooter>
    </Modal>
  );
};

UpdateRvtoolsAssessmentModal.displayName = "UpdateRvtoolsAssessmentModal";
