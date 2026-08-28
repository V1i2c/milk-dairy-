import { useMemo, useState } from "react";
import { useApp } from "../../store/AppContext";
import { computeCustomerMonthSummary } from "../../utils/billing";
import { addMonths, formatMonthLabel, monthKeyOf, subMonths } from "../../utils/date";
import { Button, Card, EmptyState } from "../ui/primitives";
import { downloadCustomerBill, openCustomerBillInNewTab } from "../../utils/pdf";
import { IconChevronLeft, IconChevronRight, IconDownload, IconReceipt } from "../icons";

export function Billing() {
  const { state, setPayment } = useApp();
  const [month, setMonth] = useState(new Date());
  const monthKey = monthKeyOf(month);

  const summaries = useMemo(
    () =>
      state.customers
        .map((c) => computeCustomerMonthSummary(c, monthKey, state.overrides))
        // Always show active customers; keep paused/deleted-from-schedule customers visible
        // only if they actually had deliveries that month (so past bills stay accessible).
        .filter((s) => s.customer.active || s.totalLitres > 0 || s.absentDays > 0)
        .sort((a, b) => b.totalAmount - a.totalAmount),
    [state.customers, state.overrides, monthKey]
  );

  const totalRevenue = summaries.reduce((s, x) => s + x.totalAmount, 0);
  const totalLitres = summaries.reduce((s, x) => s + x.totalLitres, 0);

  return (
    <div className="space-y-4 pb-24">
      <Card className="flex items-center justify-between">
        <button onClick={() => setMonth((m) => subMonths(m, 1))} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
          <IconChevronLeft width={18} height={18} />
        </button>
        <p className="font-semibold">{formatMonthLabel(monthKey)}</p>
        <button onClick={() => setMonth((m) => addMonths(m, 1))} className="rounded-lg p-2" style={{ background: "var(--color-surface-alt)" }}>
          <IconChevronRight width={18} height={18} />
        </button>
      </Card>

      <Card className="flex items-center justify-between">
        <div>
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Total billed this month
          </p>
          <p className="text-xl font-bold" style={{ color: "var(--color-primary)" }}>
            {state.settings.currency}
            {totalRevenue.toFixed(2)}
          </p>
        </div>
        <div className="text-right">
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Litres delivered
          </p>
          <p className="text-xl font-bold">{totalLitres.toFixed(2)} L</p>
        </div>
      </Card>

      {summaries.length === 0 ? (
        <EmptyState icon={<IconReceipt width={32} height={32} />} title="Nothing to bill yet" description="Add customers and log deliveries to see bills here." />
      ) : (
        <div className="space-y-2.5">
          {summaries.map((s) => {
            const key = `${s.customer.id}|${monthKey}`;
            const payment = state.payments[key];
            return (
              <Card key={s.customer.id}>
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="truncate font-semibold">{s.customer.name}</p>
                    <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                      {s.totalLitres.toFixed(2)} L · {s.deliveredDays} days delivered · {s.absentDays} absent
                    </p>
                  </div>
                  <p className="shrink-0 text-lg font-bold" style={{ color: "var(--color-primary)" }}>
                    {state.settings.currency}
                    {s.totalAmount.toFixed(2)}
                  </p>
                </div>
                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Button
                    variant="secondary"
                    onClick={() => downloadCustomerBill(s, state.settings)}
                  >
                    <IconDownload width={15} height={15} /> Download PDF
                  </Button>
                  <button
                    className="text-xs underline"
                    style={{ color: "var(--color-text-muted)" }}
                    onClick={() => openCustomerBillInNewTab(s, state.settings)}
                  >
                    Can't download? Preview instead
                  </button>
                  <label className="ml-auto flex items-center gap-1.5 text-xs font-medium">
                    <input
                      type="checkbox"
                      checked={!!payment?.paid}
                      onChange={(e) =>
                        setPayment({
                          customerId: s.customer.id,
                          monthKey,
                          paid: e.target.checked,
                          paidDate: e.target.checked ? new Date().toISOString().slice(0, 10) : undefined,
                          paidAmount: e.target.checked ? s.totalAmount : undefined,
                        })
                      }
                    />
                    Marked paid
                  </label>
                </div>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}
