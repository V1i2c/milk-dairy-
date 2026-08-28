import type { Customer, DeliveryOverride, DeliveryResult, Session } from "../types";
import { differenceInCalendarDays, isBefore, parseISODate, toISODate } from "./date";

export const overrideKey = (customerId: string, dateISO: string, session: Session): string =>
  `${customerId}|${dateISO}|${session}`;

/** Determine whether the customer's default schedule delivers on this calendar date+session. */
export function isScheduledOnDate(customer: Customer, dateISO: string, session: Session): boolean {
  const sessionSchedule = customer.schedule[session];
  if (!sessionSchedule.enabled) return false;

  const date = parseISODate(dateISO);
  const join = parseISODate(customer.joinDate);
  // strip time, compare calendar day
  if (isBefore(date, join) && differenceInCalendarDays(date, join) < 0) return false;

  switch (customer.schedule.frequency) {
    case "daily":
      return true;
    case "weekly":
      return customer.schedule.weeklyDays.includes(date.getDay());
    case "alternate": {
      const anchor = parseISODate(customer.schedule.alternateAnchor || customer.joinDate);
      const diff = differenceInCalendarDays(date, anchor);
      return diff >= 0 ? diff % 2 === 0 : Math.abs(diff) % 2 === 0;
    }
    default:
      return false;
  }
}

/** Resolve the actual delivery (override takes precedence over the auto-generated default). */
export function getDelivery(
  customer: Customer,
  dateISO: string,
  session: Session,
  overrides: Record<string, DeliveryOverride>
): DeliveryResult {
  const key = overrideKey(customer.id, dateISO, session);
  const override = overrides[key];
  const scheduled = isScheduledOnDate(customer, dateISO, session);
  const defaultQty = customer.schedule[session].qty;

  if (override) {
    if (override.status === "absent") {
      return { status: "absent", qty: 0, isOverride: true, note: override.note };
    }
    return {
      status: "delivered",
      qty: override.qty ?? defaultQty,
      isOverride: true,
      note: override.note,
    };
  }

  if (scheduled) {
    return { status: "delivered", qty: defaultQty, isOverride: false };
  }

  return { status: "none", qty: 0, isOverride: false };
}

/** All customers who have at least one active session for the given date (scheduled or overridden-to-deliver). */
export function customersForDate(
  customers: Customer[],
  dateISO: string,
  overrides: Record<string, DeliveryOverride>
): { customer: Customer; morning: DeliveryResult; evening: DeliveryResult }[] {
  return customers
    .filter((c) => c.active)
    .map((customer) => ({
      customer,
      morning: getDelivery(customer, dateISO, "morning", overrides),
      evening: getDelivery(customer, dateISO, "evening", overrides),
    }))
    .filter(
      ({ morning, evening }) => morning.status !== "none" || evening.status !== "none"
    );
}

export const dateRangeDays = (start: Date, end: Date): Date[] => {
  const days: Date[] = [];
  const cursor = new Date(start);
  while (cursor <= end) {
    days.push(new Date(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return days;
};

export { toISODate };
