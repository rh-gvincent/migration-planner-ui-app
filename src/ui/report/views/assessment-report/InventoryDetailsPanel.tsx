import type {
  Infra,
  InventoryData,
} from "@openshift-migration-advisor/planner-sdk";
import {
  EsxiHostHardwareDetails,
  InfrastructureSummary,
  StorageDatastoreDetails,
  VCenterClusterDetails,
} from "@openshift-migration-advisor/shared-components";
import { Grid, GridItem } from "@patternfly/react-core";
import React from "react";

import { useDashboardViewModel } from "../../view-models/useDashboardViewModel";

interface Props {
  infra: Infra;
  clusters?: { [key: string]: InventoryData };
  isAggregateView?: boolean;
  clusterFound?: boolean;
  vcenterVersion?: string;
  vcenterId?: string;
}

export const InventoryDetailsPanel: React.FC<Props> = ({
  infra,
  clusters,
  isAggregateView = true,
  clusterFound = true,
  vcenterVersion,
  vcenterId,
}) => {
  const { infrastructureSummary, clusterDetailRows, selectedClusterDetails } =
    useDashboardViewModel({
      infra,
      vcenterVersion,
      vcenterId,
      clusters,
      isAggregateView,
    });

  if (!clusterFound && !isAggregateView) {
    return (
      <Grid hasGutter>
        <GridItem>
          <div style={{ padding: "24px" }}>
            No data is available for the selected cluster.
          </div>
        </GridItem>
      </Grid>
    );
  }

  return (
    <Grid hasGutter>
      <GridItem>
        <InfrastructureSummary summary={infrastructureSummary} />
      </GridItem>
      <GridItem>
        <VCenterClusterDetails
          isAggregateView={isAggregateView}
          rows={clusterDetailRows}
          details={selectedClusterDetails}
        />
      </GridItem>
      <GridItem>
        <EsxiHostHardwareDetails hosts={infra.hosts} />
      </GridItem>
      <GridItem>
        <StorageDatastoreDetails datastores={infra.datastores} />
      </GridItem>
    </Grid>
  );
};

InventoryDetailsPanel.displayName = "InventoryDetailsPanel";
