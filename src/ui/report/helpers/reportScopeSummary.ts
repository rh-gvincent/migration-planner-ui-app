export type ReportScopeCounts = {
  vmCount: number;
  vcenterCount: number;
  clusterCount: number;
};

const pluralize = (count: number, singular: string, plural: string): string =>
  count === 1 ? singular : plural;

export const formatReportScopeCounts = (counts: ReportScopeCounts): string => {
  const parts = [
    `${counts.vcenterCount} ${pluralize(counts.vcenterCount, "vCenter", "vCenters")}`,
    `${counts.clusterCount} ${pluralize(counts.clusterCount, "cluster", "clusters")}`,
    `${counts.vmCount} VMs`,
  ];
  return parts.join(" - ");
};
