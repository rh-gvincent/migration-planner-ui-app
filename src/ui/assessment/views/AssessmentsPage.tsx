import { css } from "@emotion/css";
import type {
  AssessmentV2,
  AssessmentV2Summary,
} from "@openshift-migration-advisor/planner-sdk";
import ColumnManagementModal, {
  type ColumnManagementModalColumn,
} from "@patternfly/react-component-groups/dist/dynamic/ColumnManagementModal";
import {
  Button,
  PageSection,
  Stack,
  StackItem,
  Toolbar,
  ToolbarContent,
  ToolbarItem,
} from "@patternfly/react-core";
import { RhUiColumnsIcon } from "@patternfly/react-icons";
import React, { useMemo, useState } from "react";

import { AttributeValueFilter } from "../../core/components/attribute-value-filter/AttributeValueFilter";
import { attributeValueFilterToolbarStyle } from "../../core/components/attribute-value-filter/styles";
import type { AttributeValueFilterAttribute } from "../../core/components/attribute-value-filter/types";
import { ConfirmationModal } from "../../core/components/ConfirmationModal";
import CreateAssessmentDropdown from "../../core/components/CreateAssessmentDropdown";
import { CreateDiscoveryAssessmentModal } from "../../environment/views/environment-modals/CreateDiscoveryAssessmentModal";
import { formatAssessmentOwner } from "../helpers/assessmentOwner";
import { useAssessmentPageViewModel } from "../view-models/useAssessmentPageViewModel";
import { useCreateRVToolsAssessmentViewModel } from "../view-models/useCreateRvtoolsAssessmentViewModel";
import { CompareAssessmentMethodsTable } from "./assessment-empty/CompareAssessmentMethodsTable";
import AssessmentEmptyState from "./AssessmentEmptyState";
import { AssessmentsList } from "./AssessmentsList";
import {
  COLUMN_MANAGEMENT_METADATA,
  type ColumnKey,
  Columns,
  type SortableColumn,
} from "./AssessmentsTable";
import { CreateRvtoolsAssessmentModal } from "./create-rvtools/CreateRvtoolsAssessmentModal";
import { UpdateAssessmentModal } from "./UpdateAssessmentModal";

type AssessmentsPageProps = {
  assessments: AssessmentV2Summary[];
  assessmentDetails?: ReadonlyMap<string, AssessmentV2>;
};

const EMPTY_ASSESSMENT_DETAILS: ReadonlyMap<string, AssessmentV2> = new Map();

const tableContainerStyle = css`
  max-width: 100%;
  overflow: auto;
`;

export const AssessmentsPage: React.FC<AssessmentsPageProps> = ({
  assessments,
  assessmentDetails = EMPTY_ASSESSMENT_DETAILS,
}) => {
  const {
    sources = [],
    isSharingAssessment,
    isUnsharingAssessment,
    isDeletingAssessment,
    isColumnModalOpen,
    setIsColumnModalOpen,
    visibleColumns,
    setVisibleColumns,
    sortBy,
    setSortBy,
    updateAssessment,
    shareAssessment,
    unshareAssessment,
    deleteAssessment,
    selectedSources,
    setSelectedSources,
    selectedOwners,
    setSelectedOwners,
    nameFilter,
    setNameFilter,
    clearAllFilters,
  } = useAssessmentPageViewModel();

  const rvtoolsVm = useCreateRVToolsAssessmentViewModel();

  const columnManagementData = React.useMemo(
    (): ColumnManagementModalColumn[] =>
      (Object.keys(Columns) as ColumnKey[])
        .filter((key) => key !== "Actions")
        .map((key) => ({
          key,
          title: COLUMN_MANAGEMENT_METADATA[key].title,
          isShownByDefault: COLUMN_MANAGEMENT_METADATA[key].isShownByDefault,
          isShown: visibleColumns.includes(key),
          isUntoggleable: COLUMN_MANAGEMENT_METADATA[key].isUntoggleable,
        })),
    [visibleColumns],
  );

  const handleApplyColumns = React.useCallback(
    (newColumns: ColumnManagementModalColumn[]) => {
      const selectedKeys = newColumns
        .filter((col) => col.isShown)
        .map((col) => col.key as ColumnKey);
      setVisibleColumns(selectedKeys);
      setIsColumnModalOpen(false);
    },
    [setVisibleColumns, setIsColumnModalOpen],
  );

  const [isDiscoveryApplianceModalOpen, setIsDiscoveryApplianceModalOpen] =
    useState(false);
  const [isUpdateModalOpen, setIsUpdateModalOpen] = useState(false);
  const [isSharingModalOpen, setIsSharingModalOpen] = useState(false);
  const [isUnsharingModalOpen, setIsUnsharingModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedAssessment, setSelectedAssessment] =
    useState<AssessmentV2Summary | null>(null);

  const owners = useMemo(
    () =>
      Array.from(
        new Set(
          (Array.isArray(assessments) ? assessments : [])
            .map((a) => {
              return formatAssessmentOwner(a);
            })
            .filter((name) => !!name && name.trim() !== ""),
        ),
      ).sort((a, b) => a.localeCompare(b)),
    [assessments],
  );

  const onSort = (
    _event: unknown,
    columnKey: SortableColumn,
    direction: "asc" | "desc",
  ): void => {
    setSortBy({ columnKey, direction });
  };

  const filterAttributes = useMemo(
    (): AttributeValueFilterAttribute[] => [
      {
        id: "name",
        label: "Name",
        type: "text",
        value: nameFilter,
        onChange: setNameFilter,
        placeholder: "Filter by name",
        ariaLabel: "Filter by name",
      },
      {
        id: "owner",
        label: "Owner",
        type: "checkbox",
        options: owners.map((owner) => ({ value: owner, label: owner })),
        selections: selectedOwners,
        onSelectionsChange: setSelectedOwners,
      },
      {
        id: "discovery-appliance",
        label: "Discovery appliance",
        type: "checkbox",
        options: sources.map((source) => ({
          value: source.id,
          label: source.name,
        })),
        selections: selectedSources,
        onSelectionsChange: setSelectedSources,
      },
    ],
    [
      owners,
      nameFilter,
      selectedOwners,
      selectedSources,
      sources,
      setNameFilter,
      setSelectedOwners,
      setSelectedSources,
    ],
  );

  const handleUpdateAssessment = (assessmentId: string): void => {
    const assessment = assessments.find((a) => a.id === assessmentId);
    if (assessment) {
      setSelectedAssessment(assessment);
      setIsUpdateModalOpen(true);
    }
  };
  const handleShareAssessment = (assessmentId: string): void => {
    const assessment = assessments.find((a) => a.id === assessmentId);
    if (assessment) {
      setSelectedAssessment(assessment);
      setIsSharingModalOpen(true);
    }
  };
  const handleUnshareAssessment = (assessmentId: string): void => {
    const assessment = assessments.find((a) => a.id === assessmentId);
    if (assessment) {
      setSelectedAssessment(assessment);
      setIsUnsharingModalOpen(true);
    }
  };

  const isTableEmpty = (): boolean => {
    return !Array.isArray(assessments) || assessments.length === 0;
  };

  const handleDeleteAssessment = (assessmentId: string): void => {
    const assessment = assessments.find((a) => a.id === assessmentId);
    if (assessment) {
      setSelectedAssessment(assessment);
      setIsDeleteModalOpen(true);
    }
  };

  const handleCloseUpdateModal = (): void => {
    setIsUpdateModalOpen(false);
    setSelectedAssessment(null);
  };

  const handleCloseSharingModal = (): void => {
    setIsSharingModalOpen(false);
    setSelectedAssessment(null);
  };

  const handleCloseUnsharingModal = (): void => {
    setIsUnsharingModalOpen(false);
    setSelectedAssessment(null);
  };

  const handleCloseDeleteModal = (): void => {
    setIsDeleteModalOpen(false);
    setSelectedAssessment(null);
  };

  const handleConfirmUpdate = async (name: string): Promise<void> => {
    if (!selectedAssessment) return;
    await updateAssessment(selectedAssessment.id, name);
    handleCloseUpdateModal();
  };

  const handleConfirmShare = async (): Promise<void> => {
    if (!selectedAssessment) return;
    await shareAssessment(selectedAssessment.id);
    handleCloseSharingModal();
  };

  const handleConfirmUnshare = async (): Promise<void> => {
    if (!selectedAssessment) return;
    await unshareAssessment(selectedAssessment.id);
    handleCloseUnsharingModal();
  };

  const handleConfirmDelete = async (): Promise<void> => {
    if (!selectedAssessment) return;
    await deleteAssessment(selectedAssessment.id);
    handleCloseDeleteModal();
  };

  return (
    <>
      {isTableEmpty() ? (
        <StackItem>
          <Stack hasGutter>
            <StackItem>
              <AssessmentEmptyState
                CreateAssessmentButton={
                  <CreateAssessmentDropdown
                    onCreateRVToolAssessment={
                      rvtoolsVm.openRVtoolAssessmentModal
                    }
                    onCreateDiscoveryApplianceAssessment={() => {
                      setIsDiscoveryApplianceModalOpen(true);
                    }}
                  />
                }
              />
            </StackItem>
            <StackItem>
              <PageSection
                aria-labelledby="discovery-method-comparison-heading"
                isWidthLimited
                isCenterAligned
              >
                <CompareAssessmentMethodsTable />
              </PageSection>
            </StackItem>
          </Stack>
        </StackItem>
      ) : (
        <Stack>
          <StackItem>
            <Toolbar
              clearAllFilters={clearAllFilters}
              className={attributeValueFilterToolbarStyle}
            >
              <ToolbarContent>
                <AttributeValueFilter
                  attributes={filterAttributes}
                  defaultActiveAttributeId="name"
                />
                <ToolbarItem>
                  <Button
                    variant="control"
                    icon={<RhUiColumnsIcon />}
                    onClick={() => setIsColumnModalOpen(true)}
                    aria-label="Manage columns"
                  />
                </ToolbarItem>
                <ToolbarItem>
                  <CreateAssessmentDropdown
                    onCreateRVToolAssessment={
                      rvtoolsVm.openRVtoolAssessmentModal
                    }
                    onCreateDiscoveryApplianceAssessment={() => {
                      setIsDiscoveryApplianceModalOpen(true);
                    }}
                  />
                </ToolbarItem>
              </ToolbarContent>
            </Toolbar>
          </StackItem>
          <StackItem>
            <div className={tableContainerStyle}>
              <AssessmentsList
                assessments={assessments}
                assessmentDetails={assessmentDetails}
                nameFilter={nameFilter}
                sortBy={sortBy}
                onSort={onSort}
                onDelete={handleDeleteAssessment}
                onUpdate={handleUpdateAssessment}
                onShareAssessment={handleShareAssessment}
                onUnshareAssessment={handleUnshareAssessment}
                selectedSources={selectedSources}
                selectedOwners={selectedOwners}
                visibleColumns={visibleColumns}
              />
            </div>
          </StackItem>
        </Stack>
      )}

      {rvtoolsVm.isOpen && (
        <CreateRvtoolsAssessmentModal
          isOpen={rvtoolsVm.isOpen}
          onCancel={rvtoolsVm.onCancel}
          onClose={rvtoolsVm.closeRVtoolAssessmentModal}
          onSubmit={rvtoolsVm.onSubmit}
          onClearError={rvtoolsVm.onClearError}
          onFileRemoved={rvtoolsVm.onFileRemoved}
          isLoading={rvtoolsVm.isLoading}
          hasError={rvtoolsVm.hasError}
          errorMessage={rvtoolsVm.errorMessage}
          filesStatusByKey={rvtoolsVm.filesStatusByKey}
        />
      )}

      {isDiscoveryApplianceModalOpen && (
        <CreateDiscoveryAssessmentModal
          isOpen={isDiscoveryApplianceModalOpen}
          onClose={() => setIsDiscoveryApplianceModalOpen(false)}
          sources={sources}
        />
      )}

      <UpdateAssessmentModal
        isOpen={isUpdateModalOpen}
        onClose={handleCloseUpdateModal}
        onSubmit={(name) => {
          void handleConfirmUpdate(name);
        }}
        name={selectedAssessment?.name || ""}
      />

      <ConfirmationModal
        isOpen={isSharingModalOpen}
        onClose={handleCloseSharingModal}
        onCancel={handleCloseSharingModal}
        onConfirm={() => {
          void handleConfirmShare();
        }}
        isDisabled={isSharingAssessment}
        title="Share assessment with partner"
        primaryButtonVariant="primary"
        confirmButtonText="Share"
      >
        Your partner will receive access to the{" "}
        <b>{selectedAssessment?.name}</b> assessment.
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={isUnsharingModalOpen}
        onClose={handleCloseUnsharingModal}
        onCancel={handleCloseUnsharingModal}
        onConfirm={() => {
          void handleConfirmUnshare();
        }}
        isDisabled={isUnsharingAssessment}
        title="Unshare assessment with partner"
        titleIconVariant="warning"
        primaryButtonVariant="danger"
        confirmButtonText="Unshare"
      >
        Your partner will lose access to the <b>{selectedAssessment?.name}</b>{" "}
        assessment.
      </ConfirmationModal>

      <ConfirmationModal
        isOpen={isDeleteModalOpen}
        onClose={handleCloseDeleteModal}
        onCancel={handleCloseDeleteModal}
        onConfirm={() => {
          void handleConfirmDelete();
        }}
        isDisabled={isDeletingAssessment}
        title="Delete Assessment"
        titleIconVariant="warning"
        primaryButtonVariant="danger"
      >
        Are you sure you want to delete <b>{selectedAssessment?.name}?</b>
      </ConfirmationModal>

      <ColumnManagementModal
        isOpen={isColumnModalOpen}
        onClose={() => setIsColumnModalOpen(false)}
        appliedColumns={columnManagementData}
        applyColumns={handleApplyColumns}
      />
    </>
  );
};

AssessmentsPage.displayName = "AssessmentsPage";
