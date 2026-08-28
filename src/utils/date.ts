import {
  format,
  parseISO,
  differenceInCalendarDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isBefore,
  isAfter,
  isSameDay,
  addMonths,
  subMonths,
  getDaysInMonth,
} from "date-fns";

export const toISODate = (date: Date): string => format(date, "yyyy-MM-dd");

export const parseISODate = (iso: string): Date => parseISO(iso);

export const todayISO = (): string => toISODate(new Date());

export const monthKeyOf = (date: Date): string => format(date, "yyyy-MM");

export const monthKeyToDate = (monthKey: string): Date => parseISO(`${monthKey}-01`);

export const formatDisplay = (iso: string): string => {
  try {
    return format(parseISO(iso), "d MMM yyyy");
  } catch {
    return iso;
  }
};

export const formatMonthLabel = (monthKey: string): string => {
  try {
    return format(monthKeyToDate(monthKey), "MMMM yyyy");
  } catch {
    return monthKey;
  }
};

export {
  differenceInCalendarDays,
  startOfMonth,
  endOfMonth,
  eachDayOfInterval,
  isBefore,
  isAfter,
  isSameDay,
  addMonths,
  subMonths,
  getDaysInMonth,
};
