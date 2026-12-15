import type {
  AssessmentV2,
  AssessmentV2Summary,
  InventoryData,
  InventoryV2,
} from "@openshift-migration-advisor/planner-sdk";

export const makeInventoryV2 = (
  overrides: Partial<InventoryV2> = {},
): InventoryV2 => ({
  id: "vc-1",
  data: {
    infra: { totalHosts: 1, networks: [], datastores: [] },
    vms: { total: 1 },
  } as unknown as InventoryData,
  ...overrides,
});

export const makeAssessmentV2Summary = (
  overrides: Partial<AssessmentV2Summary> = {},
): AssessmentV2Summary => ({
  id: "a-1",
  name: "Test Assessment",
  sourceType: "inventory",
  datastoresCount: 1,
  hostsCount: 1,
  vmsCount: 1,
  networksCount: 1,
  createdAt: new Date("2024-01-01T00:00:00Z"),
  ...overrides,
});

export const makeAssessmentV2 = (
  overrides: Partial<AssessmentV2> = {},
): AssessmentV2 => ({
  id: "a-1",
  name: "Test Assessment",
  sourceType: "inventory",
  data: makeInventoryV2(),
  totalClusters: 1,
  vcenters: [{ id: "vc-1" }],
  ...overrides,
});
