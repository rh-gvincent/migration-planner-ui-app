import { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";

import { routes } from "../../../routing/Routes";
import { useEnvironmentPage } from "../../environment/view-models/EnvironmentPageContext";

export interface AssessmentEmptyPageViewModel {
  onSelectDiscoveryAppliance: () => void;
  isDiscoveryApplianceModalOpen: boolean;
  onCancelDiscoveryApplianceModal: () => void;
  onCloseDiscoveryApplianceModal: () => void;
}

export const useAssessmentEmptyPageViewModel =
  (): AssessmentEmptyPageViewModel => {
    const navigate = useNavigate();
    const environmentVm = useEnvironmentPage();
    const [isDiscoveryApplianceModalOpen, setIsDiscoveryApplianceModalOpen] =
      useState(false);

    const onCancelDiscoveryApplianceModal = useCallback((): void => {
      setIsDiscoveryApplianceModalOpen(false);
      environmentVm.setDownloadUrl("");
      void environmentVm.listSources();
    }, [environmentVm]);

    const onCloseDiscoveryApplianceModal = useCallback((): void => {
      onCancelDiscoveryApplianceModal();
      void navigate(routes.environments);
    }, [onCancelDiscoveryApplianceModal, navigate]);

    return {
      onSelectDiscoveryAppliance: () => {
        setIsDiscoveryApplianceModalOpen(true);
      },
      isDiscoveryApplianceModalOpen,
      onCancelDiscoveryApplianceModal,
      onCloseDiscoveryApplianceModal,
    };
  };
