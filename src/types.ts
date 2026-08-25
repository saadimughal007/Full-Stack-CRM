export type LeadStatus = "new" | "contacted" | "qualified" | "lost" | "scheduled";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  status: LeadStatus;
  preferredTime?: string; // ISO string if previously scheduled
  reason?: string;
}
