import { useMemo, useState } from "react";
import { useApp } from "../../store/AppContext";
import { customersForDate } from "../../utils/scheduling";
import { toISODate, formatDisplay } from "../../utils/date";
import { Button, Card, EmptyState, Input } from "../ui/primitives";
import { DayEntryModal } from "./DayEntryModal";
import { IconCalendar, IconChevronLeft, IconChevronRight, IconMoon, IconSun } from "../icons";
import { qtyLabel } from "../../constants";
import type { Customer } from "../../types";

export function DailyLog() {
  const { state } = useApp();
  const [dateISO, setDateISO] = useState(toISODate(new Date()));
  const [activeCustomer, setActiveCustomer] = useState<Customer | null>(null);

  const entries = useMemo(
    () => customersForDate(state.customers, dateISO, state.overrides),
    [state.customers, state.overrides, dateISO]
  );

  const shiftDate = (delta: number) => {
    const d = new Date(dateISO);
    d.setDate(d.getDate() + delta);
    setDateISO(toISODate(d));
  };

  const totalLitresToday = entries.reduce(
    (sum, e) =>
      sum +
      (e.morning.status === "delivered" ? e.morning.qty : 0) +
      (e.evening.status === "delivered" ? e.evening.qty : 0),
    0
  );

  return (
    <div className="space-y-4 pb-24">
      <Card className="flex items-center justify-between gap-2">
        <button onClick={() => shiftDate(-1)} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
          <IconChevronLeft width={18} height={18} />
        </button>
        <div className="flex flex-1 items-center justify-center gap-2">
          <IconCalendar width={16} height={16} style={{ color: "var(--color-text-muted)" }} />
          <Input
            type="date"
            value={dateISO}
            onChange={(e) => setDateISO(e.target.value)}
            className="max-w-[170px] text-center"
          />
        </div>
        <button onClick={() => shiftDate(1)} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
          <IconChevronRight width={18} height={18} />
        </button>
      </Card>

      <div className="flex items-center justify-between px-1">
        <p className="text-sm font-medium" style={{ color: "var(--color-text)" }}>
          {formatDisplay(dateISO)}
        </p>
        <p className="text-sm font-semibold" style={{ color: "var(--color-primary)" }}>
          {totalLitresToday.toFixed(2)} L scheduled
        </p>
      </div>

      {entries.length === 0 ? (
        <EmptyState
          icon={<IconCalendar width={32} height={32} />}
          title="No deliveries scheduled"
          description="No active customers are scheduled for this date. Add customers with a delivery schedule from the Customers tab."
        />
      ) : (
        <div className="space-y-2.5">
          {entries.map(({ customer, morning, evening }) => (
            <Card key={customer.id} className="flex items-center justify-between gap-3">
              <button className="min-w-0 flex-1 text-left" onClick={() => setActiveCustomer(customer)}>
                <p className="truncate font-semibold" style={{ color: "var(--color-text)" }}>
                  {customer.name}
                </p>
                <div className="mt-1 flex flex-wrap gap-2 text-xs">
                  {customer.schedule.morning.enabled && (
                    <StatusChip icon={<IconSun width={13} height={13} />} status={morning.status} qty={morning.qty} />
                  )}
                  {customer.schedule.evening.enabled && (
                    <StatusChip icon={<IconMoon width={13} height={13} />} status={evening.status} qty={evening.qty} />
                  )}
                </div>
              </button>
              <Button variant="secondary" onClick={() => setActiveCustomer(customer)}>
                Edit
              </Button>
            </Card>
          ))}
        </div>
      )}

      {activeCustomer && (
        <DayEntryModal customer={activeCustomer} dateISO={dateISO} onClose={() => setActiveCustomer(null)} />
      )}
    </div>
  );
}

function StatusChip({
  icon,
  status,
  qty,
}: {
  icon: React.ReactNode;
  status: "delivered" | "absent" | "none";
  qty: number;
}) {
  const color =
    status === "delivered" ? "var(--color-success)" : status === "absent" ? "var(--color-danger)" : "var(--color-text-muted)";
  const label = status === "delivered" ? qtyLabel(qty) : status === "absent" ? "Absent" : "Off";
  return (
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-1 font-medium" style={{ background: "var(--color-surface-alt)", color }}>
      {icon}
      {label}
    </span>
  );
}
