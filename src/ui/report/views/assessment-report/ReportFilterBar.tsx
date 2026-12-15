import { css } from "@emotion/css";
import {
  Content,
  ContentVariants,
  MenuToggle,
  type MenuToggleElement,
  Select,
  SelectList,
  SelectOption,
  Split,
  SplitItem,
  Stack,
  StackItem,
} from "@patternfly/react-core";
import React from "react";

import type { ClusterViewModel } from "../../helpers/clusterViewModel";
import type { GroupViewModel } from "../../helpers/groupViewModel";
import {
  formatReportScopeCounts,
  type ReportScopeCounts,
} from "../../helpers/reportScopeSummary";
import type { ClusterOption } from "./ClusterView";

const filterBarStyle = css`
  align-items: center;
`;

export interface ReportFilterBarProps {
  clusterView: ClusterViewModel;
  clusterSelectDisabled: boolean;
  isClusterSelectOpen: boolean;
  onClusterSelectOpenChange: (open: boolean) => void;
  onClusterSelect: (
    event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined,
  ) => void;
  viewingGroupView?: GroupViewModel;
  isViewingGroupSelectOpen?: boolean;
  onViewingGroupSelectOpenChange?: (open: boolean) => void;
  onViewingGroupSelect?: (
    event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined,
  ) => void;
  vcenterView?: GroupViewModel;
  isVcenterSelectOpen?: boolean;
  onVcenterSelectOpenChange?: (open: boolean) => void;
  onVcenterSelect?: (
    event: React.MouseEvent<Element, MouseEvent> | undefined,
    value: string | number | undefined,
  ) => void;
  reportCounts?: ReportScopeCounts;
}

export const ReportFilterBar: React.FC<ReportFilterBarProps> = ({
  clusterView,
  clusterSelectDisabled,
  isClusterSelectOpen,
  onClusterSelectOpenChange,
  onClusterSelect,
  viewingGroupView,
  isViewingGroupSelectOpen = false,
  onViewingGroupSelectOpenChange,
  onViewingGroupSelect,
  vcenterView,
  isVcenterSelectOpen = false,
  onVcenterSelectOpenChange,
  onVcenterSelect,
  reportCounts,
}) => {
  const showViewingGroup = viewingGroupView?.showGroupFilter;
  const showVcenter = vcenterView?.showGroupFilter;

  return (
    <Stack hasGutter>
      <StackItem>
        <Split hasGutter className={filterBarStyle}>
          {showViewingGroup ? (
            <>
              <SplitItem>
                <Select
                  isScrollable
                  isOpen={isViewingGroupSelectOpen}
                  selected={viewingGroupView.selectionId}
                  onSelect={onViewingGroupSelect}
                  onOpenChange={(isOpen: boolean) => {
                    if (!viewingGroupView.groupSelectDisabled) {
                      onViewingGroupSelectOpenChange?.(isOpen);
                    }
                  }}
                  toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                    <MenuToggle
                      ref={toggleRef}
                      isExpanded={isViewingGroupSelectOpen}
                      onClick={() => {
                        if (!viewingGroupView.groupSelectDisabled) {
                          onViewingGroupSelectOpenChange?.(
                            !isViewingGroupSelectOpen,
                          );
                        }
                      }}
                      isDisabled={viewingGroupView.groupSelectDisabled}
                    >
                      Viewing group: {viewingGroupView.selectionLabel}
                    </MenuToggle>
                  )}
                >
                  <SelectList>
                    {viewingGroupView.groupOptions.map((option) => (
                      <SelectOption key={option.id} value={option.id}>
                        {option.label}
                      </SelectOption>
                    ))}
                  </SelectList>
                </Select>
              </SplitItem>
            </>
          ) : null}
          {showVcenter ? (
            <SplitItem>
              <Select
                isScrollable
                isOpen={isVcenterSelectOpen}
                selected={vcenterView.selectionId}
                onSelect={onVcenterSelect}
                onOpenChange={(isOpen: boolean) => {
                  if (!vcenterView.groupSelectDisabled) {
                    onVcenterSelectOpenChange?.(isOpen);
                  }
                }}
                toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                  <MenuToggle
                    ref={toggleRef}
                    isExpanded={isVcenterSelectOpen}
                    onClick={() => {
                      if (!vcenterView.groupSelectDisabled) {
                        onVcenterSelectOpenChange?.(!isVcenterSelectOpen);
                      }
                    }}
                    isDisabled={vcenterView.groupSelectDisabled}
                  >
                    {vcenterView.selectionLabel}
                  </MenuToggle>
                )}
              >
                <SelectList>
                  {vcenterView.groupOptions.map((option) => (
                    <SelectOption key={option.id} value={option.id}>
                      {option.label}
                    </SelectOption>
                  ))}
                </SelectList>
              </Select>
            </SplitItem>
          ) : null}
          <SplitItem>
            <Select
              isScrollable
              isOpen={isClusterSelectOpen}
              selected={clusterView.selectionId}
              onSelect={onClusterSelect}
              onOpenChange={(isOpen: boolean) => {
                if (!clusterSelectDisabled) {
                  onClusterSelectOpenChange(isOpen);
                }
              }}
              toggle={(toggleRef: React.Ref<MenuToggleElement>) => (
                <MenuToggle
                  ref={toggleRef}
                  isExpanded={isClusterSelectOpen}
                  onClick={() => {
                    if (!clusterSelectDisabled) {
                      onClusterSelectOpenChange(!isClusterSelectOpen);
                    }
                  }}
                  isDisabled={clusterSelectDisabled}
                >
                  {clusterView.selectionLabel}
                </MenuToggle>
              )}
            >
              <SelectList>
                {clusterView.clusterOptions.map((option: ClusterOption) => (
                  <SelectOption key={option.id} value={option.id}>
                    {option.label}
                  </SelectOption>
                ))}
              </SelectList>
            </Select>
          </SplitItem>
        </Split>
      </StackItem>
      {reportCounts && (
        <StackItem>
          <Content component={ContentVariants.small}>
            {formatReportScopeCounts(reportCounts)}
          </Content>
        </StackItem>
      )}
    </Stack>
  );
};

ReportFilterBar.displayName = "ReportFilterBar";
