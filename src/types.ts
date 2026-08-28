export type Session = "morning" | "evening";

export type Frequency = "daily" | "alternate" | "weekly";

export interface SessionSchedule {
  enabled: boolean;
  qty: number; // litres
}

export interface CustomerSchedule {
  frequency: Frequency;
  /** Used when frequency === 'weekly'. 0 = Sunday ... 6 = Saturday */
  weeklyDays: number[];
  /** Used when frequency === 'alternate'. ISO date (yyyy-MM-dd) the pattern is anchored to (a delivery day). */
  alternateAnchor: string;
  morning: SessionSchedule;
  evening: SessionSchedule;
}

export interface Customer {
  id: string;
  name: string;
  phone?: string;
  address?: string;
  ratePerLitre: number;
  joinDate: string; // ISO yyyy-MM-dd
  active: boolean;
  schedule: CustomerSchedule;
  notes?: string;
  createdAt: string;
}

export type OverrideStatus = "delivered" | "absent";

export interface DeliveryOverride {
  customerId: string;
  date: string; // ISO yyyy-MM-dd
  session: Session;
  status: OverrideStatus;
  qty?: number; // only relevant when status === 'delivered'
  note?: string;
}

export type ExpenseCategory = "feed" | "medicine" | "accessories" | "transport" | "other";

export interface Expense {
  id: string;
  date: string; // ISO yyyy-MM-dd
  category: ExpenseCategory;
  item: string;
  quantity?: number;
  unit?: string;
  unitCost?: number;
  totalCost: number;
  notes?: string;
}

export interface PaymentRecord {
  customerId: string;
  monthKey: string; // yyyy-MM
  paid: boolean;
  paidDate?: string;
  paidAmount?: number;
}

export type ThemeId = "dairyFresh" | "sunriseAmber" | "indigoNight" | "classicBlue" | "terracotta";

export interface AppSettings {
  businessName: string;
  ownerName: string;
  currency: string;
  defaultRate: number;
  theme: ThemeId;
}

export interface AppState {
  customers: Customer[];
  overrides: Record<string, DeliveryOverride>;
  expenses: Expense[];
  payments: Record<string, PaymentRecord>;
  settings: AppSettings;
}

export interface DeliveryResult {
  status: "delivered" | "absent" | "none";
  qty: number;
  isOverride: boolean;
  note?: string;
}

export type Tab = "dashboard" | "customers" | "daily" | "calendar" | "billing" | "expenses" | "settings";

