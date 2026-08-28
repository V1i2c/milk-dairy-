import { useMemo, useState } from "react";
import { useApp } from "../../store/AppContext";
import { EXPENSE_CATEGORIES } from "../../constants";
import type { Expense, ExpenseCategory } from "../../types";
import { Button, Card, EmptyState, Field, Input, Select } from "../ui/primitives";
import { Modal } from "../ui/Modal";
import { addMonths, formatDisplay, formatMonthLabel, monthKeyOf, subMonths, todayISO } from "../../utils/date";
import { computeExpensesForMonth, sumExpenses, expensesByCategory } from "../../utils/billing";
import { IconChevronLeft, IconChevronRight, IconPlus, IconTrash, IconWallet } from "../icons";

function ExpenseFormModal({ onClose, existing }: { onClose: () => void; existing?: Expense }) {
  const { addExpense, updateExpense } = useApp();
  const [date, setDate] = useState(existing?.date ?? todayISO());
  const [category, setCategory] = useState<ExpenseCategory>(existing?.category ?? "feed");
  const [item, setItem] = useState(existing?.item ?? "");
  const [quantity, setQuantity] = useState(existing?.quantity?.toString() ?? "");
  const [unit, setUnit] = useState(existing?.unit ?? "");
  const [unitCost, setUnitCost] = useState(existing?.unitCost?.toString() ?? "");
  const [totalCost, setTotalCost] = useState(existing?.totalCost?.toString() ?? "");
  const [notes, setNotes] = useState(existing?.notes ?? "");
  const [error, setError] = useState("");

  const qtyNum = parseFloat(quantity);
  const unitCostNum = parseFloat(unitCost);
  const autoTotal = !Number.isNaN(qtyNum) && !Number.isNaN(unitCostNum) ? qtyNum * unitCostNum : null;

  const effectiveTotal = totalCost ? parseFloat(totalCost) : autoTotal ?? 0;

  const handleSave = () => {
    if (!item.trim()) {
      setError("Item name is required.");
      return;
    }
    if (!effectiveTotal || effectiveTotal <= 0) {
      setError("Enter a total cost (or quantity + unit cost).");
      return;
    }
    const payload = {
      date,
      category,
      item: item.trim(),
      quantity: qtyNum || undefined,
      unit: unit.trim() || undefined,
      unitCost: unitCostNum || undefined,
      totalCost: effectiveTotal,
      notes: notes.trim() || undefined,
    };
    if (existing) updateExpense({ ...payload, id: existing.id });
    else addExpense(payload);
    onClose();
  };

  return (
    <Modal title={existing ? "Edit Expense" : "Add Expense"} onClose={onClose}>
      <Field label="Date">
        <Input type="date" value={date} onChange={(e) => setDate(e.target.value)} />
      </Field>
      <Field label="Category">
        <Select value={category} onChange={(e) => setCategory(e.target.value as ExpenseCategory)}>
          {EXPENSE_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Select>
      </Field>
      <Field label="Item / description">
        <Input value={item} onChange={(e) => setItem(e.target.value)} placeholder="e.g. Cattle feed bag, deworming tablets" />
      </Field>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Quantity (optional)">
          <Input type="number" min={0} value={quantity} onChange={(e) => setQuantity(e.target.value)} placeholder="e.g. 2" />
        </Field>
        <Field label="Unit (optional)">
          <Input value={unit} onChange={(e) => setUnit(e.target.value)} placeholder="e.g. bags, packets" />
        </Field>
      </div>
      <div className="grid grid-cols-2 gap-3">
        <Field label="Unit cost (optional)">
          <Input type="number" min={0} value={unitCost} onChange={(e) => setUnitCost(e.target.value)} placeholder="e.g. 850" />
        </Field>
        <Field label="Total cost (₹)" hint={autoTotal ? `Auto: ${autoTotal.toFixed(2)}` : undefined}>
          <Input
            type="number"
            min={0}
            value={totalCost}
            onChange={(e) => setTotalCost(e.target.value)}
            placeholder={autoTotal ? autoTotal.toFixed(2) : "0"}
          />
        </Field>
      </div>
      <Field label="Notes (optional)">
        <Input value={notes} onChange={(e) => setNotes(e.target.value)} />
      </Field>
      {error && (
        <p className="mb-2 text-sm font-medium" style={{ color: "var(--color-danger)" }}>
          {error}
        </p>
      )}
      <div className="mt-2 flex justify-end gap-2">
        <Button variant="secondary" onClick={onClose}>
          Cancel
        </Button>
        <Button onClick={handleSave}>{existing ? "Save" : "Add expense"}</Button>
      </div>
    </Modal>
  );
}

export function Expenses() {
  const { state, deleteExpense } = useApp();
  const [month, setMonth] = useState(new Date());
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<Expense | null>(null);
  const monthKey = monthKeyOf(month);

  const monthExpenses = useMemo(
    () => computeExpensesForMonth(state.expenses, monthKey).sort((a, b) => (a.date < b.date ? 1 : -1)),
    [state.expenses, monthKey]
  );
  const total = sumExpenses(monthExpenses);
  const byCategory = expensesByCategory(monthExpenses);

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

      <Card>
        <div className="mb-3 flex items-center justify-between">
          <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
            Total business expenses (feed, medicine, accessories & more)
          </p>
          <p className="text-xl font-bold" style={{ color: "var(--color-danger)" }}>
            {state.settings.currency}
            {total.toFixed(2)}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          {EXPENSE_CATEGORIES.map((c) => (
            <span
              key={c.value}
              className="rounded-lg px-2.5 py-1.5 text-xs font-medium"
              style={{ background: "var(--color-surface-alt)", color: "var(--color-text-muted)" }}
            >
              {c.label}: {state.settings.currency}
              {(byCategory[c.value] || 0).toFixed(0)}
            </span>
          ))}
        </div>
      </Card>

      <Button onClick={() => setCreating(true)} className="w-full">
        <IconPlus width={16} height={16} /> Add expense
      </Button>

      {monthExpenses.length === 0 ? (
        <EmptyState
          icon={<IconWallet width={32} height={32} />}
          title="No expenses logged"
          description="Track feed, medicine, accessories and other costs for your dairy to see true monthly profit."
        />
      ) : (
        <div className="space-y-2">
          {monthExpenses.map((e) => (
            <Card key={e.id} className="flex items-center justify-between gap-2">
              <button className="min-w-0 flex-1 text-left" onClick={() => setEditing(e)}>
                <p className="truncate font-medium">{e.item}</p>
                <p className="text-xs" style={{ color: "var(--color-text-muted)" }}>
                  {formatDisplay(e.date)} · {EXPENSE_CATEGORIES.find((c) => c.value === e.category)?.label}
                  {e.quantity ? ` · ${e.quantity}${e.unit ? " " + e.unit : ""}` : ""}
                </p>
              </button>
              <div className="flex items-center gap-2">
                <p className="font-semibold">
                  {state.settings.currency}
                  {e.totalCost.toFixed(2)}
                </p>
                <button
                  className="rounded-lg p-2"
                  style={{ background: "var(--color-surface-alt)", color: "var(--color-danger)" }}
                  onClick={() => deleteExpense(e.id)}
                >
                  <IconTrash width={15} height={15} />
                </button>
              </div>
            </Card>
          ))}
        </div>
      )}

      {creating && <ExpenseFormModal onClose={() => setCreating(false)} />}
      {editing && <ExpenseFormModal existing={editing} onClose={() => setEditing(null)} />}
    </div>
  );
}
