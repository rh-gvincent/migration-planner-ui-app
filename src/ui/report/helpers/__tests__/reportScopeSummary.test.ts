import { describe, expect, it } from "vitest";

import { formatReportScopeCounts } from "../reportScopeSummary";

describe("formatReportScopeCounts", () => {
  it("formats singular and plural labels", () => {
    expect(
      formatReportScopeCounts({
        vmCount: 64,
        vcenterCount: 1,
        clusterCount: 2,
      }),
    ).toBe("1 vCenter - 2 clusters - 64 VMs");
  });
});
