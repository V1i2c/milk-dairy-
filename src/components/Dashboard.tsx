import { useMemo } from "react";
import { useApp } from "../store/AppContext";
import { computeCustomerMonthSummary, computeExpensesForMonth, sumExpenses } from "../utils/billing";
import { customersForDate } from "../utils/scheduling";
import { formatMonthLabel, monthKeyOf, todayISO, formatDisplay } from "../utils/date";
import { Card, EmptyState } from "./ui/primitives";
import { IconAlert, IconDroplet, IconMoon, IconSun, IconUsers } from "./icons";
import type { Tab } from "../types";

export function Dashboard({ onNavigate }: { onNavigate: (tab: Tab) => void }) {
  const { state } = useApp();
  const monthKey = monthKeyOf(new Date());
  const today = todayISO();

  const todaysEntries = useMemo(
    () => customersForDate(state.customers, today, state.overrides),
    [state.customers, state.overrides, today]
  );

  const monthSummaries = useMemo(
    () => state.customers.map((c) => computeCustomerMonthSummary(c, monthKey, state.overrides)),
    [state.customers, state.overrides, monthKey]
  );

  const revenue = monthSummaries.reduce((s, x) => s + x.totalAmount, 0);
  const litres = monthSummaries.reduce((s, x) => s + x.totalLitres, 0);
  const monthExpenses = computeExpensesForMonth(state.expenses, monthKey);
  const expensesTotal = sumExpenses(monthExpenses);
  const net = revenue - expensesTotal;

  const todaysAbsent = todaysEntries.filter(
    (e) => e.morning.status === "absent" || e.evening.status === "absent"
  );
  const todaysMorningLitres = todaysEntries.reduce((s, e) => s + (e.morning.status === "delivered" ? e.morning.qty : 0), 0);
  const todaysEveningLitres = todaysEntries.reduce((s, e) => s + (e.evening.status === "delivered" ? e.evening.qty : 0), 0);

  return (
    <div className="space-y-4 pb-24">
      <Card style={{ background: "var(--color-primary)" }} className="text-white">
        <p className="text-xs opacity-90">{formatDisplay(today)}</p>
        <p className="mt-1 text-2xl font-bold">
          {(todaysMorningLitres + todaysEveningLitres).toFixed(2)} L scheduled today
        </p>
        <div className="mt-3 flex gap-4 text-sm opacity-95">
          <span className="flex items-center gap-1.5">
            <IconSun width={15} height={15} /> {todaysMorningLitres.toFixed(2)} L
          </span>
          <span className="flex items-center gap-1.5">
            <IconMoon width={15} height={15} /> {todaysEveningLitres.toFixed(2)} L
          </span>
          <button onClick={() => onNavigate("daily")} className="ml-auto underline">
            Open daily log →
          </button>
        </div>
      </Card>

      {todaysAbsent.length > 0 && (
        <Card className="flex items-start gap-2" style={{ borderColor: "var(--color-accent)" }}>
          <IconAlert width={18} height={18} style={{ color: "var(--color-accent)" }} />
          <div>
            <p className="text-sm font-semibold">{todaysAbsent.length} customer(s) marked absent today</p>
            <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
              {todaysAbsent.map((e) => e.customer.name).join(", ")}
            </p>
          </div>
        </Card>
      )}

      <div className="grid grid-cols-2 gap-3">
        <Stat icon={<IconUsers width={16} height={16} />} label="Active customers" value={`${state.customers.filter((c) => c.active).length}`} onClick={() => onNavigate("customers")} />
        <Stat icon={<IconDroplet width={16} height={16} />} label={`${formatMonthLabel(monthKey)} litres`} value={`${litres.toFixed(1)} L`} onClick={() => onNavigate("calendar")} />
      </div>

      <Card>
        <p className="mb-3 text-sm font-semibold">{formatMonthLabel(monthKey)} summary (so far)</p>
        <Row label="Revenue billed" value={`${state.settings.currency}${revenue.toFixed(2)}`} onClick={() => onNavigate("billing")} />
        <Row label="Business expenses" value={`- ${state.settings.currency}${expensesTotal.toFixed(2)}`} negative onClick={() => onNavigate("expenses")} />
        <div className="my-2 h-px" style={{ background: "var(--color-border)" }} />
        <Row label="Net profit" value={`${state.settings.currency}${net.toFixed(2)}`} strong />
      </Card>

      {state.customers.length === 0 && (
        <EmptyState
          icon={<IconUsers width={32} height={32} />}
          title="Welcome to your milk diary"
          description="Start by adding customers and their delivery schedule from the Customers tab — deliveries then auto-fill every day."
        />
      )}
    </div>
  );
}

function Stat({ icon, label, value, onClick }: { icon: React.ReactNode; label: string; value: string; onClick?: () => void }) {
  return (
    <button onClick={onClick} className="text-left">
      <Card>
        <span className="mb-1 flex items-center gap-1.5 text-xs" style={{ color: "var(--color-text-muted)" }}>
          {icon} {label}
        </span>
        <span className="text-lg font-bold">{value}</span>
      </Card>
    </button>
  );
}

function Row({
  label,
  value,
  strong,
  negative,
  onClick,
}: {
  label: string;
  value: string;
  strong?: boolean;
  negative?: boolean;
  onClick?: () => void;
}) {
  return (
    <button onClick={onClick} className="flex w-full items-center justify-between py-1 text-left">
      <span className="text-sm" style={{ color: "var(--color-text-muted)" }}>
        {label}
      </span>
      <span
        className={strong ? "text-lg font-bold" : "text-sm font-semibold"}
        style={{ color: strong ? "var(--color-primary)" : negative ? "var(--color-danger)" : "var(--color-text)" }}
      >
        {value}
      </span>
    </button>
  );
}
