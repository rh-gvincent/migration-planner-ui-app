import "@testing-library/jest-dom";

import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import {
  DISCOVERY_APPLIANCE_UPLOAD_SOURCE,
  ReportSourceStatus,
  RVTOOLS_FILE_UPLOAD_SOURCE,
} from "../ReportSourceStatus";

describe("ReportSourceStatus", () => {
  it("shows the RVTools file-upload source line", () => {
    render(<ReportSourceStatus sourceType="rvtools" />);

    expect(screen.getByText(RVTOOLS_FILE_UPLOAD_SOURCE)).toBeInTheDocument();
    expect(
      screen.queryByText(DISCOVERY_APPLIANCE_UPLOAD_SOURCE),
    ).not.toBeInTheDocument();
  });

  it("shows the discovery appliance source line", () => {
    render(<ReportSourceStatus sourceType="source" />);

    expect(
      screen.getByText(DISCOVERY_APPLIANCE_UPLOAD_SOURCE),
    ).toBeInTheDocument();
    expect(
      screen.queryByText(RVTOOLS_FILE_UPLOAD_SOURCE),
    ).not.toBeInTheDocument();
  });
});
