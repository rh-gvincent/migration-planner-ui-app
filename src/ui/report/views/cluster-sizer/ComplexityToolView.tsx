import React from "react";

import { ToolLayout } from "../../../core/components/ToolLayout";
import type { UseComplexityToolOptions } from "../../view-models/RecommendationToolOptions";
import { useComplexityToolViewModel } from "../../view-models/useComplexityToolViewModel";
import { getRecommendationToolTitle } from "../migration-recommendations/constants";
import { ComplexityResult } from "./ComplexityResult";
import { MigrationComplexityHelpPopover } from "./MigrationComplexityHelpPopover";

interface ComplexityToolViewProps {
  onBack: () => void;
  clusterName: string;
  clusterId: string;
  assessmentId: string;
  options?: Omit<UseComplexityToolOptions, "autoLoad">;
  isReadOnly?: boolean;
}

export const ComplexityToolView: React.FC<ComplexityToolViewProps> = ({
  onBack,
  clusterName,
  clusterId,
  assessmentId,
  options,
  isReadOnly = false,
}) => {
  const {
    complexityEstimation,
    isCalculatingComplexity,
    complexityError,
    estimationByComplexity,
    isCalculatingEstimationByComplexity,
    estimationByComplexityError,
  } = useComplexityToolViewModel(assessmentId, clusterId, {
    ...options,
    autoLoad: !isReadOnly,
  });

  return (
    <ToolLayout
      title={getRecommendationToolTitle("complexity")}
      help={<MigrationComplexityHelpPopover />}
      onBack={onBack}
    >
      <ComplexityResult
        clusterName={clusterName}
        complexityOutput={complexityEstimation}
        isLoading={isCalculatingComplexity}
        error={complexityError ?? null}
        estimationByComplexity={estimationByComplexity}
        isLoadingEstimationByComplexity={isCalculatingEstimationByComplexity}
        estimationByComplexityError={estimationByComplexityError ?? null}
      />
    </ToolLayout>
  );
};

ComplexityToolView.displayName = "ComplexityToolView";
