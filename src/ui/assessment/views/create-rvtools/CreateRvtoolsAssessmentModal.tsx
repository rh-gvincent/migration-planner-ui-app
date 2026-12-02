import { yupResolver } from "@hookform/resolvers/yup";
import { TextInputFormGroup } from "@openshift-migration-advisor/shared-components";
import {
  Alert,
  Button,
  Checkbox,
  Content,
  ContentVariants,
  Form,
  FormGroup,
  FormHelperText,
  HelperText,
  HelperTextItem,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import { RhUiExternalLinkIcon } from "@patternfly/react-icons";
import React from "react";
import { Controller, FormProvider, useForm } from "react-hook-form";

import {
  MAX_RVTOOLS_FILES,
  RVTOOLS_ACCEPT,
  RVTOOLS_DATA_SHARING_URL,
  RVTOOLS_FILE_REQUIREMENTS_URL,
} from "../../rvtools/constants";
import { MultipleFilesInputFormGroup } from "../../rvtools/MultipleFilesInputFormGroup";
import type { RvtoolsFileState } from "../../rvtools/types";
import type { CreateRvtoolsAssessmentFormValues } from "./types";
import { createRVToolValidationSchema } from "./validation";

export interface CreateRvtoolsAssessmentModalProps {
  isOpen: boolean;
  onCancel: () => void;
  onClose: () => void;
  onSubmit?: (payload: CreateRvtoolsAssessmentFormValues) => void;
  onClearError?: () => void;
  isLoading?: boolean;
  error?: Error | null;
  fileResults?: RvtoolsFileState[];
}

const FORM_ID = "create-rvtools-assessment-form";

export const CreateRvtoolsAssessmentModal: React.FC<
  CreateRvtoolsAssessmentModalProps
> = ({
  isOpen,
  onCancel,
  onClose,
  onSubmit,
  onClearError,
  isLoading = false,
  error = null,
  fileResults = [],
}) => {
  const methods = useForm<CreateRvtoolsAssessmentFormValues>({
    resolver: yupResolver(createRVToolValidationSchema),
    mode: "onTouched",
    defaultValues: {
      name: "",
      consentChecked: false,
      files: [],
    },
  });
  const {
    formState: { errors: formErrors },
  } = methods;

  const handleFormSubmit = (
    values: CreateRvtoolsAssessmentFormValues,
  ): void => {
    onSubmit?.({
      name: values.name.trim(),
      consentChecked: values.consentChecked,
      files: values.files,
    });
  };

  return (
    <Modal variant="medium" isOpen={isOpen} onClose={onClose}>
      <ModalHeader title="Create assessment from RVTools" />
      <ModalBody>
        <Stack hasGutter>
          {error && (
            <StackItem>
              <Alert
                variant="danger"
                isInline
                title="An error occurred while creating the assessment"
              >
                {error.message}
              </Alert>
            </StackItem>
          )}
          <StackItem>
            <FormProvider<CreateRvtoolsAssessmentFormValues> {...methods}>
              <Form
                id={FORM_ID}
                noValidate
                onSubmit={(event) => {
                  void methods.handleSubmit(handleFormSubmit)(event);
                }}
              >
                <TextInputFormGroup
                  id="rvtools-assessment-name"
                  name="name"
                  label="Assessment name"
                  placeholder="Enter assessment name"
                  isRequired
                  isDisabled={isLoading}
                />

                <MultipleFilesInputFormGroup
                  id="rvtools-files"
                  name="files"
                  label="RVTools files (Excel)"
                  description={
                    <Content component={ContentVariants.p}>
                      Select one or more Excel files from RVTools. Multiple
                      files are merged into one assessment. An assessment will
                      be created from files that process successfully. Files
                      with errors will be excluded.
                      <br />
                      <a
                        href={RVTOOLS_FILE_REQUIREMENTS_URL}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        RVTools file requirements
                      </a>
                    </Content>
                  }
                  isRequired
                  isDisabled={isLoading}
                  accept={RVTOOLS_ACCEPT}
                  maxFiles={MAX_RVTOOLS_FILES}
                  fileResults={fileResults}
                  onClearError={onClearError}
                />

                <FormGroup fieldId="rvtools-data-share-consent" isRequired>
                  <Controller
                    control={methods.control}
                    name="consentChecked"
                    render={({ field }) => (
                      <Checkbox
                        id="rvtools-data-share-consent"
                        name={field.name}
                        label={
                          <>
                            I agree to share aggregated data about my
                            environment with Red Hat.{" "}
                            <a
                              href={RVTOOLS_DATA_SHARING_URL}
                              target="_blank"
                              rel="noopener noreferrer"
                            >
                              Learn more <RhUiExternalLinkIcon />
                            </a>
                          </>
                        }
                        isChecked={field.value}
                        onChange={(_event, checked) => field.onChange(checked)}
                        onBlur={field.onBlur}
                        ref={field.ref}
                        isDisabled={isLoading}
                        aria-invalid={Boolean(formErrors.consentChecked)}
                        aria-describedby={
                          formErrors.consentChecked
                            ? "rvtools-data-share-consent-error"
                            : undefined
                        }
                      />
                    )}
                  />
                  {formErrors.consentChecked?.message && (
                    <FormHelperText id="rvtools-data-share-consent-error">
                      <HelperText>
                        <HelperTextItem variant="error">
                          {formErrors.consentChecked.message}
                        </HelperTextItem>
                      </HelperText>
                    </FormHelperText>
                  )}
                </FormGroup>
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
          Create assessment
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

CreateRvtoolsAssessmentModal.displayName = "CreateRvtoolsAssessmentModal";

export default CreateRvtoolsAssessmentModal;
