import { useMemo, useState } from "react";
import { useApp } from "../../store/AppContext";
import { getDelivery } from "../../utils/scheduling";
import {
  addMonths,
  eachDayOfInterval,
  endOfMonth,
  formatMonthLabel,
  isSameDay,
  monthKeyOf,
  startOfMonth,
  subMonths,
  toISODate,
} from "../../utils/date";
import { Card, EmptyState, Select } from "../ui/primitives";
import { DayEntryModal } from "../daily/DayEntryModal";
import { IconChevronLeft, IconChevronRight, IconUsers } from "../icons";
import { WEEKDAY_LABELS } from "../../constants";
import { computeCustomerMonthSummary } from "../../utils/billing";

export function CustomerCalendar({
  selectedCustomerId,
  onSelectCustomer,
}: {
  selectedCustomerId: string | null;
  onSelectCustomer: (id: string) => void;
}) {
  const { state } = useApp();
  const [month, setMonth] = useState(new Date());
  const [openDate, setOpenDate] = useState<string | null>(null);

  const customer = state.customers.find((c) => c.id === selectedCustomerId) ?? null;

  const monthDays = useMemo(
    () => eachDayOfInterval({ start: startOfMonth(month), end: endOfMonth(month) }),
    [month]
  );

  const leadingBlanks = startOfMonth(month).getDay();

  const summary = useMemo(
    () =>
      customer
        ? computeCustomerMonthSummary(customer, monthKeyOf(month), state.overrides, new Date())
        : null,
    [customer, month, state.overrides]
  );

  if (state.customers.length === 0) {
    return (
      <EmptyState
        icon={<IconUsers width={32} height={32} />}
        title="No customers to show"
        description="Add a customer first from the Customers tab, then track their daily calendar here."
      />
    );
  }

  return (
    <div className="space-y-4 pb-24">
      <Select
        value={selectedCustomerId ?? ""}
        onChange={(e) => onSelectCustomer(e.target.value)}
      >
        <option value="" disabled>
          Select a customer
        </option>
        {state.customers.map((c) => (
          <option key={c.id} value={c.id}>
            {c.name}
          </option>
        ))}
      </Select>

      {customer && (
        <>
          <Card className="flex items-center justify-between">
            <button onClick={() => setMonth((m) => subMonths(m, 1))} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
              <IconChevronLeft width={18} height={18} />
            </button>
            <p className="font-semibold">{formatMonthLabel(monthKeyOf(month))}</p>
            <button onClick={() => setMonth((m) => addMonths(m, 1))} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
              <IconChevronRight width={18} height={18} />
            </button>
          </Card>

          <Card>
            <div className="mb-2 grid grid-cols-7 text-center text-[11px] font-semibold" style={{ color: "var(--color-text-muted)" }}>
              {WEEKDAY_LABELS.map((d) => (
                <div key={d}>{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-7 gap-1">
              {Array.from({ length: leadingBlanks }).map((_, i) => (
                <div key={`b-${i}`} />
              ))}
              {monthDays.map((day) => {
                const dateISO = toISODate(day);
                const morning = customer.schedule.morning.enabled
                  ? getDelivery(customer, dateISO, "morning", state.overrides)
                  : null;
                const evening = customer.schedule.evening.enabled
                  ? getDelivery(customer, dateISO, "evening", state.overrides)
                  : null;
                const isToday = isSameDay(day, new Date());
                const isFuture = day > new Date() && !isToday;

                return (
                  <button
                    key={dateISO}
                    onClick={() => setOpenDate(dateISO)}
                    className="flex aspect-square flex-col items-center justify-center rounded-lg border text-[11px]"
                    style={{
                      borderColor: isToday ? "var(--color-primary)" : "var(--color-border)",
                      background: isFuture ? "var(--color-bg)" : "var(--color-surface)",
                      opacity: isFuture ? 0.55 : 1,
                    }}
                  >
                    <span className="font-semibold" style={{ color: "var(--color-text)" }}>
                      {day.getDate()}
                    </span>
                    <span className="flex gap-0.5">
                      <Dot result={morning} />
                      <Dot result={evening} />
                    </span>
                  </button>
                );
              })}
            </div>
            <Legend />
          </Card>

          {summary && (
            <Card>
              <p className="mb-2 text-sm font-semibold">This month so far</p>
              <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                <Stat label="Total litres" value={`${summary.totalLitres.toFixed(2)} L`} />
                <Stat label="Delivered days" value={`${summary.deliveredDays}`} />
                <Stat label="Absent days" value={`${summary.absentDays}`} />
                <Stat label="Amount" value={`₹${summary.totalAmount.toFixed(2)}`} accent />
              </div>
            </Card>
          )}

          {openDate && (
            <DayEntryModal customer={customer} dateISO={openDate} onClose={() => setOpenDate(null)} />
          )}
        </>
      )}
    </div>
  );
}

function Dot({ result }: { result: { status: "delivered" | "absent" | "none" } | null }) {
  if (!result || result.status === "none") return <span className="h-1.5 w-1.5 rounded-full" style={{ background: "var(--color-border)" }} />;
  return (
    <span
      className="h-1.5 w-1.5 rounded-full"
      style={{ background: result.status === "delivered" ? "var(--color-success)" : "var(--color-danger)" }}
    />
  );
}

function Legend() {
  return (
    <div className="mt-3 flex flex-wrap gap-3 text-[11px]" style={{ color: "var(--color-text-muted)" }}>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-success)" }} /> Delivered
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-danger)" }} /> Absent
      </span>
      <span className="flex items-center gap-1">
        <span className="h-2 w-2 rounded-full" style={{ background: "var(--color-border)" }} /> Not scheduled
      </span>
      <span>Tap any day to edit</span>
    </div>
  );
}

function Stat({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
      <p className="text-[11px]" style={{ color: "var(--color-text-muted)" }}>
        {label}
      </p>
      <p className="text-base font-semibold" style={{ color: accent ? "var(--color-primary)" : "var(--color-text)" }}>
        {value}
      </p>
    </div>
  );
}
