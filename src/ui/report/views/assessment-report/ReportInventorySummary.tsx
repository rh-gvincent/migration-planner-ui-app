import React from "react";

import {
  formatReportScopeCounts,
  type ReportScopeCounts,
} from "../../helpers/reportScopeSummary";

export interface ReportInventorySummaryProps {
  reportCounts: ReportScopeCounts;
}

export const ReportInventorySummary: React.FC<ReportInventorySummaryProps> = ({
  reportCounts,
}) =>
  reportCounts.vmCount ? (
    <>
      Inventory: <strong>{formatReportScopeCounts(reportCounts)}</strong>
    </>
  ) : (
    "No vSphere clusters detected"
  );

ReportInventorySummary.displayName = "ReportInventorySummary";
