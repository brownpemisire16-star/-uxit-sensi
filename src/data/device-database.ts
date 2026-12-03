export const DEVICE_DATABASE_SOURCE = {
  name: "TechAPI",
  attribution: "Data from TechAPI",
  indexUrl: "https://gettechapi.github.io/TechAPI/v1/smartphones/index.json",
  detailsUrl: "https://gettechapi.github.io/TechAPI/v1/smartphones/",
  projectUrl: "https://gettechapi.github.io/TechAPI/",
  license: "CC BY-SA 4.0",
  licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/",
} as const;

export type DeviceIndexRecord = {
  slug: string;
  name: string;
  url: string;
};

export type DeviceIndexResponse = {
  count?: number;
  results?: DeviceIndexRecord[];
};

export function isValidDeviceRecord(value: unknown): value is DeviceIndexRecord {
  if (!value || typeof value !== "object") return false;

  const record = value as Record<string, unknown>;

  return (
    typeof record.slug === "string" &&
    typeof record.name === "string" &&
    typeof record.url === "string"
  );
}
