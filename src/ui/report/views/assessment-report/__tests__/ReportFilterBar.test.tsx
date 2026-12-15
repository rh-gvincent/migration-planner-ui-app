import "@testing-library/jest-dom";

import { cleanup, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import { makeInventoryV2 } from "../../../../../test-utils/assessmentApiFixtures";
import { buildGroupViewModel } from "../../../helpers/groupViewModel";
import { ALL_CLUSTERS_ID, buildClusterViewModel } from "../ClusterView";
import { ReportFilterBar } from "../ReportFilterBar";

afterEach(() => cleanup());

const clusterView = buildClusterViewModel({
  selectedClusterId: ALL_CLUSTERS_ID,
});

const viewingGroupView = buildGroupViewModel({
  labelMode: "viewing-group",
  subsetInventories: [
    {
      id: "group-1",
      name: "Migration wave 1",
      vcenterId: "vcenter-1",
      vmsCount: 10,
      createdAt: new Date("2026-06-29T12:00:00.000Z"),
      inventory: makeInventoryV2({ id: "vcenter-1" }),
    },
  ],
});

const vcenterView = buildGroupViewModel({
  labelMode: "vcenter",
  subsetInventories: [
    {
      id: "group-2",
      name: "Second VC",
      vcenterId: "vcenter-2",
      vmsCount: 5,
      createdAt: new Date("2026-06-29T12:00:00.000Z"),
      inventory: makeInventoryV2({ id: "vcenter-2" }),
    },
  ],
});

const defaultProps = {
  clusterView,
  clusterSelectDisabled: false,
  isClusterSelectOpen: false,
  onClusterSelectOpenChange: vi.fn(),
  onClusterSelect: vi.fn(),
  viewingGroupView,
  isViewingGroupSelectOpen: false,
  onViewingGroupSelectOpenChange: vi.fn(),
  onViewingGroupSelect: vi.fn(),
  vcenterView,
  isVcenterSelectOpen: false,
  onVcenterSelectOpenChange: vi.fn(),
  onVcenterSelect: vi.fn(),
  reportCounts: {
    vmCount: 15,
    vcenterCount: 2,
    clusterCount: 2,
  },
};

describe("ReportFilterBar", () => {
  it("shows viewing group, vCenter, and cluster filters with scope summary", () => {
    render(<ReportFilterBar {...defaultProps} />);

    expect(screen.getByText(/Viewing group:/)).toBeInTheDocument();
    expect(screen.getByText("All vCenters")).toBeInTheDocument();
    expect(screen.getByText("All vSphere clusters")).toBeInTheDocument();
    expect(
      screen.getByText("2 vCenters - 2 clusters - 15 VMs"),
    ).toBeInTheDocument();
  });

  it("renders viewing group before vCenter before cluster", () => {
    render(<ReportFilterBar {...defaultProps} />);

    const toggles = screen.getAllByRole("button");
    const groupIndex = toggles.findIndex((node) =>
      node.textContent?.includes("Viewing group:"),
    );
    const vCenterIndex = toggles.findIndex(
      (node) => node.textContent === "All vCenters",
    );
    const clusterIndex = toggles.findIndex(
      (node) => node.textContent === "All vSphere clusters",
    );
    expect(groupIndex).toBeGreaterThanOrEqual(0);
    expect(vCenterIndex).toBeGreaterThan(groupIndex);
    expect(clusterIndex).toBeGreaterThan(vCenterIndex);
  });
});
