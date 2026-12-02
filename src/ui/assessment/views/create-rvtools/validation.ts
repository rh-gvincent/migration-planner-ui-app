import * as yup from "yup";

import {
  MAX_RVTOOLS_FILES,
  RVTOOLS_MAX_FILE_BYTES,
} from "../../rvtools/constants";
import { isAllowedRvtoolsExtension } from "../../rvtools/validation";
import type {
  CreateRvtoolsAssessmentFormValues,
  UpdateRvtoolsAssessmentFormValues,
} from "./types";

const filesValidation = yup
  .array()
  .of(yup.mixed<File>().required())
  .required()
  .min(1, "Select at least one RVTools file.")
  .max(MAX_RVTOOLS_FILES, `You can upload up to ${MAX_RVTOOLS_FILES} files.`)
  .test(
    "rvtools-file-extension",
    "Unsupported file format. Please select XLSX or XLS files.",
    (files) =>
      !files || files.every((file) => isAllowedRvtoolsExtension(file.name)),
  )
  .test(
    "rvtools-file-size",
    `Each file must be no larger than ${Math.round(RVTOOLS_MAX_FILE_BYTES / (1024 * 1024))} MiB.`,
    (files) =>
      !files || files.every((file) => file.size <= RVTOOLS_MAX_FILE_BYTES),
  );

export const createRVToolValidationSchema: yup.ObjectSchema<CreateRvtoolsAssessmentFormValues> =
  yup.object({
    name: yup.string().trim().required("Assessment name is required"),
    consentChecked: yup
      .boolean()
      .required()
      .oneOf([true], "Please agree to share aggregated data."),
    files: filesValidation,
  });

export const updateRVToolValidationSchema: yup.ObjectSchema<UpdateRvtoolsAssessmentFormValues> =
  yup.object({
    files: filesValidation,
  });
