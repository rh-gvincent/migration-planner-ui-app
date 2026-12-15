import type { AssessmentV2 } from "@openshift-migration-advisor/planner-sdk";
import React from "react";

export const RVTOOLS_FILE_UPLOAD_SOURCE = "Source: RVTools file upload";
export const DISCOVERY_APPLIANCE_UPLOAD_SOURCE = "Source: Discovery appliance";

export interface ReportSourceStatusProps {
  sourceType?: AssessmentV2["sourceType"];
}

export const ReportSourceStatus: React.FC<ReportSourceStatusProps> = ({
  sourceType,
}) => {
  return sourceType === "rvtools" ? (
    <span>{RVTOOLS_FILE_UPLOAD_SOURCE}</span>
  ) : (
    <span>{DISCOVERY_APPLIANCE_UPLOAD_SOURCE}</span>
  );
};

ReportSourceStatus.displayName = "ReportSourceStatus";
