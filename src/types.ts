export type Status = "todo" | "in_progress" | "client_review" | "blocked" | "done";
export type Priority = "low" | "normal" | "high" | "urgent";

export interface WorkItem {
  id: string;
  title: string;
  client: string;
  brand: string;
  type: string;
  status: Status;
  priority: Priority;
  owners: string[];
  due: string; // YYYY-MM-DD
}

export interface Person {
  initials: string;
  name: string;
  role: string;
}

export interface ClientInfo {
  name: string;
  brands: string[];
}

export type DataState = "normal" | "empty" | "overloaded";
export type Theme = "light" | "dark";
export type FocusKey = "attention" | "today" | "waiting";
