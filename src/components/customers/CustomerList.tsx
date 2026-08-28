import { useMemo, useState } from "react";
import { useApp } from "../../store/AppContext";
import type { Customer } from "../../types";
import { Button, Card, EmptyState, Input, SectionTitle } from "../ui/primitives";
import { CustomerFormModal } from "./CustomerFormModal";
import { IconCalendar, IconEdit, IconPlus, IconTrash, IconUsers } from "../icons";
import { qtyLabel } from "../../constants";

function scheduleSummary(customer: Customer): string {
  const parts: string[] = [];
  if (customer.schedule.morning.enabled) parts.push(`AM ${qtyLabel(customer.schedule.morning.qty)}`);
  if (customer.schedule.evening.enabled) parts.push(`PM ${qtyLabel(customer.schedule.evening.qty)}`);
  const freq =
    customer.schedule.frequency === "daily"
      ? "Daily"
      : customer.schedule.frequency === "alternate"
      ? "Alternate days"
      : "Selected weekdays";
  return `${parts.join(" · ")} · ${freq}`;
}

export function CustomerList({ onOpenCalendar }: { onOpenCalendar: (customerId: string) => void }) {
  const { state, deleteCustomer, updateCustomer } = useApp();
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Customer | null>(null);
  const [creating, setCreating] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<Customer | null>(null);

  const filtered = useMemo(
    () =>
      state.customers.filter((c) => c.name.toLowerCase().includes(query.trim().toLowerCase())),
    [state.customers, query]
  );

  return (
    <div className="space-y-4 pb-24">
      <div className="flex items-center gap-2">
        <Input
          placeholder="Search customers..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <Button onClick={() => setCreating(true)} className="shrink-0">
          <IconPlus width={16} height={16} /> Add
        </Button>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<IconUsers width={32} height={32} />}
          title={state.customers.length === 0 ? "No customers yet" : "No matches"}
          description={
            state.customers.length === 0
              ? "Add your first customer with their milk schedule — mornings, evenings, or both."
              : "Try a different search term."
          }
        />
      ) : (
        <div className="space-y-2.5">
          {filtered.map((customer) => (
            <Card key={customer.id} className="flex items-center justify-between gap-3">
              <button
                className="flex min-w-0 flex-1 flex-col items-start text-left"
                onClick={() => onOpenCalendar(customer.id)}
              >
                <div className="flex items-center gap-2">
                  <span className="font-semibold" style={{ color: "var(--color-text)" }}>
                    {customer.name}
                  </span>
                  {!customer.active && (
                    <span
                      className="rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase"
                      style={{ background: "var(--color-surface-alt)", color: "var(--color-text-muted)" }}
                    >
                      Paused
                    </span>
                  )}
                </div>
                <span className="truncate text-xs" style={{ color: "var(--color-text-muted)" }}>
                  {scheduleSummary(customer)}
                </span>
                <span className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                  ₹{customer.ratePerLitre}/L{customer.phone ? ` · ${customer.phone}` : ""}
                </span>
              </button>
              <div className="flex shrink-0 items-center gap-1">
                <button
                  className="rounded-lg p-2"
                  style={{ background: "var(--color-surface-alt)" }}
                  title="Calendar"
                  onClick={() => onOpenCalendar(customer.id)}
                >
                  <IconCalendar width={16} height={16} />
                </button>
                <button
                  className="rounded-lg p-2"
                  style={{ background: "var(--color-surface-alt)" }}
                  title="Edit"
                  onClick={() => setEditing(customer)}
                >
                  <IconEdit width={16} height={16} />
                </button>
                <button
                  className="rounded-lg p-2"
                  style={{ background: "var(--color-surface-alt)" }}
                  title={customer.active ? "Pause customer" : "Resume customer"}
                  onClick={() => updateCustomer({ ...customer, active: !customer.active })}
                >
                  {customer.active ? (
                    <span className="block h-4 w-4 rounded-full border-2" style={{ borderColor: "var(--color-danger)" }} />
                  ) : (
                    <span className="block h-4 w-4 rounded-full" style={{ background: "var(--color-success)" }} />
                  )}
                </button>
                <button
                  className="rounded-lg p-2"
                  style={{ background: "var(--color-surface-alt)", color: "var(--color-danger)" }}
                  title="Delete"
                  onClick={() => setConfirmDelete(customer)}
                >
                  <IconTrash width={16} height={16} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {creating && <CustomerFormModal onClose={() => setCreating(false)} />}
      {editing && <CustomerFormModal customer={editing} onClose={() => setEditing(null)} />}

      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <Card className="w-full max-w-sm">
            <SectionTitle>Delete customer</SectionTitle>
            <p className="mb-4 text-sm" style={{ color: "var(--color-text)" }}>
              Delete <strong>{confirmDelete.name}</strong>? This removes their delivery history
              and overrides permanently. Past bills already downloaded as PDF are not affected.
            </p>
            <div className="flex justify-end gap-2">
              <Button variant="secondary" onClick={() => setConfirmDelete(null)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  deleteCustomer(confirmDelete.id);
                  setConfirmDelete(null);
                }}
              >
                Delete
              </Button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
