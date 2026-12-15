import { StatsBucket } from "./enums/stats-bucket.enum";

export function bucketLabel(bucket: string, size: string) {
  const d = new Date(bucket);
  return size === StatsBucket.HOUR
    ? d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })
    : d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
}
