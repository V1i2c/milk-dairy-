import { useMemo } from "react";
import type { Customer, Session } from "../../types";
import { useApp } from "../../store/AppContext";
import { getDelivery } from "../../utils/scheduling";
import { formatDisplay } from "../../utils/date";
import { Modal } from "../ui/Modal";
import { Button } from "../ui/primitives";
import { QtyPicker } from "../ui/QtyPicker";
import { IconMoon, IconSun } from "../icons";

export function DayEntryModal({
  customer,
  dateISO,
  onClose,
}: {
  customer: Customer;
  dateISO: string;
  onClose: () => void;
}) {
  const { state, setOverride, removeOverride } = useApp();

  const sessions = useMemo(
    () => (["morning", "evening"] as Session[]).filter((s) => customer.schedule[s].enabled),
    [customer]
  );

  return (
    <Modal title={`${customer.name} — ${formatDisplay(dateISO)}`} onClose={onClose}>
      {sessions.length === 0 && (
        <p className="text-sm" style={{ color: "var(--color-text-muted)" }}>
          This customer has no active sessions.
        </p>
      )}
      <div className="space-y-4">
        {sessions.map((session) => {
          const result = getDelivery(customer, dateISO, session, state.overrides);
          const Icon = session === "morning" ? IconSun : IconMoon;
          return (
            <div
              key={session}
              className="rounded-xl border p-3"
              style={{ borderColor: "var(--color-border)" }}
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-sm font-semibold capitalize">
                  <Icon width={16} height={16} /> {session}
                </span>
                {result.isOverride && (
                  <button
                    className="text-xs underline"
                    style={{ color: "var(--color-text-muted)" }}
                    onClick={() => removeOverride(customer.id, dateISO, session)}
                  >
                    Reset to default
                  </button>
                )}
              </div>

              <div className="mb-3 flex gap-2">
                <Button
                  variant={result.status === "delivered" ? "primary" : "secondary"}
                  className="flex-1"
                  onClick={() =>
                    setOverride({
                      customerId: customer.id,
                      date: dateISO,
                      session,
                      status: "delivered",
                      qty: result.status === "delivered" ? result.qty : customer.schedule[session].qty,
                    })
                  }
                >
                  Delivered
                </Button>
                <Button
                  variant={result.status === "absent" ? "danger" : "secondary"}
                  className="flex-1"
                  onClick={() =>
                    setOverride({
                      customerId: customer.id,
                      date: dateISO,
                      session,
                      status: "absent",
                    })
                  }
                >
                  Absent
                </Button>
              </div>

              {result.status === "delivered" && (
                <QtyPicker
                  value={result.qty}
                  onChange={(qty) =>
                    setOverride({
                      customerId: customer.id,
                      date: dateISO,
                      session,
                      status: "delivered",
                      qty,
                    })
                  }
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="mt-4 flex justify-end">
        <Button variant="secondary" onClick={onClose}>
          Done
        </Button>
      </div>
    </Modal>
  );
}
