export type LeadStatus = "new" | "contacted" | "qualified" | "lost";

export interface Lead {
  id: string;
  name: string;
  phone: string;
  status: LeadStatus;
}
