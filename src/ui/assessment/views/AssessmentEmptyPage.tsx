import {
  Content,
  Grid,
  GridItem,
  Stack,
  StackItem,
  Title,
} from "@patternfly/react-core";
import React from "react";

import { routes } from "../../../routing/Routes";
import { AppPage } from "../../core/components/AppPage";
import { EnvironmentPageProvider } from "../../environment/view-models/EnvironmentPageContext";
import { DiscoveryApplianceModal } from "../../environment/views/environment-modals/DiscoveryApplianceModal";
import { HOME_TAB_LABELS } from "../../home/constants";
import { HomeScreenSubtitle } from "../../home/views/HomeScreenSubtitle";
import { useAssessmentEmptyPageViewModel } from "../view-models/useAssessmentEmptyPageViewModel";
import { useCreateRVToolsAssessmentViewModel } from "../view-models/useCreateRvtoolsAssessmentViewModel";
import { DiscoveryApplianceCard } from "./assessment-empty/DiscoveryApplianceCard";
import { RvtoolsCard } from "./assessment-empty/RvtoolsCard";
import { CreateRvtoolsAssessmentModal } from "./create-rvtools/CreateRvtoolsAssessmentModal";

const AssessmentEmptyPageContent: React.FC = () => {
  const vm = useAssessmentEmptyPageViewModel();
  const rvtoolsVm = useCreateRVToolsAssessmentViewModel();

  return (
    <AppPage
      breadcrumbs={[
        { key: 1, to: routes.root, children: "Migration advisor" },
        {
          key: 2,
          to: routes.assessments,
          children: HOME_TAB_LABELS.assessments,
        },
        { key: 3, isActive: true, children: "Create assessment" },
      ]}
      title="Assess your migration from vCenter to OpenShift"
      subtitle={<HomeScreenSubtitle />}
    >
      <Stack hasGutter>
        <StackItem>
          <Title headingLevel="h2" size="lg">
            Select an assessment creation method
          </Title>
          <Content component="p">
            Start with a live discovery appliance scan, or upload an existing
            RVTools spreadsheet.
          </Content>
        </StackItem>
        <StackItem>
          <Grid hasGutter role="group" aria-label="Assessment creation methods">
            <GridItem md={6} xl2={4}>
              <DiscoveryApplianceCard
                onSelect={vm.onSelectDiscoveryAppliance}
              />
            </GridItem>
            <GridItem md={6} xl2={4}>
              <RvtoolsCard
                onSelect={() => rvtoolsVm.openRVtoolAssessmentModal()}
              />
            </GridItem>
          </Grid>
        </StackItem>
      </Stack>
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
      {vm.isDiscoveryApplianceModalOpen && (
        <DiscoveryApplianceModal
          initialState={{ mode: "create" }}
          onCancel={vm.onCancelDiscoveryApplianceModal}
          onClose={vm.onCloseDiscoveryApplianceModal}
        />
      )}
    </AppPage>
  );
};

export const AssessmentEmptyPage: React.FC = () => (
  <EnvironmentPageProvider>
    <AssessmentEmptyPageContent />
  </EnvironmentPageProvider>
);

AssessmentEmptyPage.displayName = "AssessmentEmptyPage";

export default AssessmentEmptyPage;
