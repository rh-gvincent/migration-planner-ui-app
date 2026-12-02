import { css, cx } from "@emotion/css";
import { Popover } from "@patternfly/react-core";
import { Table, Tbody, Td, Th, Thead, Tr } from "@patternfly/react-table";
import React from "react";

import type { RvtoolsFileUploadResult } from "../../../../data/stores/JobsStore";
import {
  getFlyoutAppendTo,
  themePopoverFlyoutClassName,
} from "../../../../lib/patternfly/flyoutAppendTo";
import { formatRvtoolsBackendErrorMessage } from "../../../assessment/rvtools";

const popoverFooterClassName = css`
  --pf-v6-c-popover__footer--BackgroundColor: var(
    --pf-t--global--background--color--floating--default
  );
`;

const fileNameStyle = css`
  word-break: break-word;
`;

const errorTextStyle = css`
  color: var(--pf-t--global--text--color--status--danger--default);
  word-break: break-word;
`;

export type RvtoolsFailedUploadsReviewPopoverProps = {
  failures: RvtoolsFileUploadResult[];
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  reviewTrigger: React.ReactElement;
};

export const RvtoolsFailedUploadsReviewPopover: React.FC<
  RvtoolsFailedUploadsReviewPopoverProps
> = ({ failures, isOpen, onOpenChange, reviewTrigger }) => {
  return (
    <Popover
      appendTo={getFlyoutAppendTo}
      aria-label="Review files with errors"
      className={cx(themePopoverFlyoutClassName, popoverFooterClassName)}
      isVisible={isOpen}
      shouldClose={() => onOpenChange(false)}
      hideOnOutsideClick
      showClose
      position="bottom-start"
      hasAutoWidth
      bodyContent={
        <Table aria-label="Failed RVTools uploads">
          <Thead>
            <Tr>
              <Th modifier="wrap">File</Th>
              <Th modifier="wrap">Error</Th>
            </Tr>
          </Thead>
          <Tbody>
            {failures.map((failure) => (
              <Tr key={`${failure.fileName}:${failure.fileSize}`}>
                <Td dataLabel="File" modifier="breakWord">
                  <span className={fileNameStyle}>{failure.fileName}</span>
                </Td>
                <Td dataLabel="Error" modifier="breakWord">
                  <span className={errorTextStyle}>
                    {failure.errorMessage
                      ? formatRvtoolsBackendErrorMessage(failure.errorMessage)
                      : "Processing failed"}
                  </span>
                </Td>
              </Tr>
            ))}
          </Tbody>
        </Table>
      }
    >
      {reviewTrigger}
    </Popover>
  );
};

RvtoolsFailedUploadsReviewPopover.displayName =
  "RvtoolsFailedUploadsReviewPopover";
