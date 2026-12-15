import {
  Content,
  ContentVariants,
  Stack,
  StackItem,
  Tab,
  Tabs,
  TabTitleText,
} from "@patternfly/react-core";
import React from "react";

import { routes } from "../../../routing/Routes";
import { AppPage } from "../../core/components/AppPage";
import { HOME_TAB_LABELS } from "../../home/constants";
import { useDiscoveryOvaExampleReportViewModel } from "../view-models/useDiscoveryOvaExampleReportViewModel";
import { Dashboard } from "./assessment-report/Dashboard";
import { ReportFilterBar } from "./assessment-report/ReportFilterBar";
import { ReportInventorySummary } from "./assessment-report/ReportInventorySummary";
import { ReportSourceStatus } from "./assessment-report/ReportSourceStatus";
import { ExampleStorageOffloadTab } from "./discovery-ova-example/ExampleStorageOffloadTab";
import { ExampleVMTable } from "./discovery-ova-example/ExampleVMTable";

const DiscoveryOvaExampleReport: React.FC = () => {
  const vm = useDiscoveryOvaExampleReportViewModel();

  return (
    <AppPage
      breadcrumbs={[
        {
          key: 1,
          children: "Migration advisor",
        },
        {
          key: 2,
          to: routes.assessments,
          children: HOME_TAB_LABELS.assessments,
        },
        {
          key: 3,
          children: "Discovery OVA example report",
          isActive: true,
        },
      ]}
      title=""
      caption={
        <Stack>
          <StackItem>
            <ReportSourceStatus sourceType="source" />
          </StackItem>
          <StackItem>
            <p>
              Presenting the information we were able to fetch from the
              discovery process
            </p>
          </StackItem>
          <StackItem>
            <ReportInventorySummary reportCounts={vm.reportCounts} />
          </StackItem>
        </Stack>
      }
    >
      <Tabs activeKey={vm.activeTab} onSelect={vm.handleTabSelect}>
        <Tab eventKey={0} title={<TabTitleText>Overview</TabTitleText>}>
          {vm.clusterView.viewInfra &&
          vm.clusterView.viewVms &&
          vm.clusterView.cpuCores &&
          vm.clusterView.ramGB ? (
            <Stack hasGutter>
              <StackItem>
                <ReportFilterBar
                  clusterView={vm.clusterView}
                  clusterSelectDisabled={vm.clusterSelectDisabled}
                  isClusterSelectOpen={vm.isClusterSelectOpen}
                  onClusterSelectOpenChange={vm.setIsClusterSelectOpen}
                  onClusterSelect={vm.handleClusterSelect}
                />
              </StackItem>
              <StackItem>
                <Dashboard
                  infra={vm.clusterView.viewInfra}
                  cpuCores={vm.clusterView.cpuCores}
                  ramGB={vm.clusterView.ramGB}
                  vms={vm.clusterView.viewVms}
                  clusters={vm.clusterView.viewClusters}
                  isAggregateView={vm.clusterView.isAggregateView}
                  clusterFound={vm.clusterView.clusterFound}
                  vcenterVersion={vm.vcenterVersion}
                  vcenterId={vm.vcenterId}
                />
              </StackItem>
            </Stack>
          ) : (
            <Content component={ContentVariants.p}>
              No data is available for the selected cluster.
            </Content>
          )}
        </Tab>

        <Tab eventKey={1} title={<TabTitleText>Virtual Machines</TabTitleText>}>
          <ExampleVMTable vms={vm.filteredVMs} />
        </Tab>

        <Tab
          eventKey={2}
          title={<TabTitleText>Storage offload estimator</TabTitleText>}
        >
          <ExampleStorageOffloadTab />
        </Tab>
      </Tabs>
    </AppPage>
  );
};

DiscoveryOvaExampleReport.displayName = "DiscoveryOvaExampleReport";

export default DiscoveryOvaExampleReport;
