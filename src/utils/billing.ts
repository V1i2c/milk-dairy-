import type { Customer, DeliveryOverride, Expense } from "../types";
import { getDelivery } from "./scheduling";
import { getDaysInMonth, isSameDay, toISODate } from "./date";

export interface DaySummary {
  dateISO: string;
  morningQty: number;
  morningStatus: "delivered" | "absent" | "none";
  eveningQty: number;
  eveningStatus: "delivered" | "absent" | "none";
}

export interface CustomerMonthSummary {
  customer: Customer;
  monthKey: string;
  days: DaySummary[];
  totalLitres: number;
  morningLitres: number;
  eveningLitres: number;
  deliveredDays: number;
  absentDays: number;
  totalAmount: number;
}

/**
 * Computes a customer's delivery summary for a given month.
 * `asOfDate` caps calculation at "today" for the current/ongoing month so the
 * running total only reflects days that have actually occurred.
 */
export function computeCustomerMonthSummary(
  customer: Customer,
  monthKey: string,
  overrides: Record<string, DeliveryOverride>,
  asOfDate: Date = new Date()
): CustomerMonthSummary {
  const [yearStr, monthStr] = monthKey.split("-");
  const year = Number(yearStr);
  const month = Number(monthStr) - 1; // 0-indexed
  const daysInMonth = getDaysInMonth(new Date(year, month, 1));

  const isCurrentMonth =
    asOfDate.getFullYear() === year && asOfDate.getMonth() === month;
  const isFutureMonth =
    year > asOfDate.getFullYear() ||
    (year === asOfDate.getFullYear() && month > asOfDate.getMonth());

  const lastDay = isFutureMonth ? 0 : isCurrentMonth ? asOfDate.getDate() : daysInMonth;

  const days: DaySummary[] = [];
  let morningLitres = 0;
  let eveningLitres = 0;
  let deliveredDays = 0;
  let absentDays = 0;

  for (let d = 1; d <= lastDay; d++) {
    const dateISO = toISODate(new Date(year, month, d));
    const morning = getDelivery(customer, dateISO, "morning", overrides);
    const evening = getDelivery(customer, dateISO, "evening", overrides);

    if (morning.status === "delivered") morningLitres += morning.qty;
    if (evening.status === "delivered") eveningLitres += evening.qty;
    if (morning.status === "delivered" || evening.status === "delivered") deliveredDays += 1;
    if (
      (morning.status === "absent" && customer.schedule.morning.enabled) ||
      (evening.status === "absent" && customer.schedule.evening.enabled)
    ) {
      absentDays += 1;
    }

    days.push({
      dateISO,
      morningQty: morning.qty,
      morningStatus: morning.status,
      eveningQty: evening.qty,
      eveningStatus: evening.status,
    });
  }

  const totalLitres = morningLitres + eveningLitres;
  const totalAmount = totalLitres * customer.ratePerLitre;

  return {
    customer,
    monthKey,
    days,
    totalLitres,
    morningLitres,
    eveningLitres,
    deliveredDays,
    absentDays,
    totalAmount,
  };
}

export function computeExpensesForMonth(expenses: Expense[], monthKey: string): Expense[] {
  return expenses.filter((e) => e.date.startsWith(monthKey));
}

export function sumExpenses(expenses: Expense[]): number {
  return expenses.reduce((sum, e) => sum + e.totalCost, 0);
}

export function expensesByCategory(expenses: Expense[]): Record<string, number> {
  return expenses.reduce<Record<string, number>>((acc, e) => {
    acc[e.category] = (acc[e.category] || 0) + e.totalCost;
    return acc;
  }, {});
}

export { isSameDay };
