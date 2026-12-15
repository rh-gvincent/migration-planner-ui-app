import type {
  Infra,
  Inventory,
  InventoryData,
  VMs,
} from "@openshift-migration-advisor/planner-sdk";
import React, { useMemo, useState } from "react";

import type { ReportScopeCounts } from "../helpers/reportScopeSummary";
import {
  ALL_CLUSTERS_ID,
  buildClusterViewModel,
  type ClusterViewModel,
} from "../views/assessment-report/ClusterView";
import { getExampleInventory } from "../views/example-data/inventoryFixture";
import type { MockVirtualMachine } from "../views/example-data/ovaVmFixture";
import { EXAMPLE_OVA_VMS } from "../views/example-data/ovaVmFixture";

export interface DiscoveryOvaExampleReportVM {
  infra: Infra | undefined;
  vms: VMs | undefined;
  clusters: { [key: string]: InventoryData } | undefined;
  reportCounts: ReportScopeCounts;
  clusterSelectDisabled: boolean;
  vcenterId: string | undefined;
  vcenterVersion: string | undefined;

  selectedClusterId: string;
  clusterView: ClusterViewModel;

  isClusterSelectOpen: boolean;
  setIsClusterSelectOpen: (open: boolean) => void;

  activeTab: string | number;
  handleTabSelect: (
    event: React.MouseEvent<HTMLElement, MouseEvent>,
    tabIndex: string | number,
  ) => void;

  handleClusterSelect: (
    event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined,
  ) => void;

  filteredVMs: MockVirtualMachine[];
}

export function useDiscoveryOvaExampleReportViewModel(): DiscoveryOvaExampleReportVM {
  const inventory: Inventory = getExampleInventory();
  const infra = inventory.vcenter?.infra;
  const vms = inventory.vcenter?.vms;
  const clusters = inventory.clusters;

  const [userSelectedClusterId, setUserSelectedClusterId] = useState<
    string | null
  >(null);
  const [isClusterSelectOpen, setIsClusterSelectOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<string | number>(0);

  const selectedClusterId = useMemo(
    () => userSelectedClusterId ?? ALL_CLUSTERS_ID,
    [userSelectedClusterId],
  );

  const clusterView = useMemo(
    () => buildClusterViewModel({ infra, vms, clusters, selectedClusterId }),
    [infra, vms, clusters, selectedClusterId],
  );

  const clusterCount = clusters ? Object.keys(clusters).length : 0;
  const clusterSelectDisabled = clusterCount <= 0;

  const reportCounts = {
    vmCount: vms?.total ?? 0,
    vcenterCount: 1,
    clusterCount,
  };

  const filteredVMs = useMemo(() => {
    if (selectedClusterId === ALL_CLUSTERS_ID) return EXAMPLE_OVA_VMS;
    return EXAMPLE_OVA_VMS.filter((vm) => vm.cluster === selectedClusterId);
  }, [selectedClusterId]);

  const handleClusterSelect = (
    _event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined,
  ) => {
    if (value == null) return;
    setUserSelectedClusterId(String(value));
    setIsClusterSelectOpen(false);
    setActiveTab(0);
  };

  const handleTabSelect = (
    _event: React.MouseEvent<HTMLElement, MouseEvent>,
    tabIndex: string | number,
  ) => {
    setActiveTab(tabIndex);
  };

  return {
    infra,
    vms,
    clusters,
    reportCounts,
    clusterSelectDisabled,
    selectedClusterId,
    clusterView,
    isClusterSelectOpen,
    setIsClusterSelectOpen,
    activeTab,
    handleTabSelect,
    handleClusterSelect,
    filteredVMs,
    vcenterId: inventory.vcenterId,
    vcenterVersion: inventory.vcenterVersion,
  };
}
