import { useState } from "react";
import type { Customer, CustomerSchedule, Frequency, Session } from "../../types";
import { Modal } from "../ui/Modal";
import { Button, Field, Input } from "../ui/primitives";
import { QtyPicker } from "../ui/QtyPicker";
import { WEEKDAY_LABELS } from "../../constants";
import { useApp } from "../../store/AppContext";
import { todayISO } from "../../utils/date";

const emptySchedule: CustomerSchedule = {
  frequency: "daily",
  weeklyDays: [1, 2, 3, 4, 5, 6, 0],
  alternateAnchor: todayISO(),
  morning: { enabled: true, qty: 1 },
  evening: { enabled: false, qty: 1 },
};

export function CustomerFormModal({
  customer,
  onClose,
}: {
  customer?: Customer;
  onClose: () => void;
}) {
  const { addCustomer, updateCustomer, state } = useApp();
  const [name, setName] = useState(customer?.name ?? "");
  const [phone, setPhone] = useState(customer?.phone ?? "");
  const [address, setAddress] = useState(customer?.address ?? "");
  const [rate, setRate] = useState(customer?.ratePerLitre ?? state.settings.defaultRate);
  const [joinDate, setJoinDate] = useState(customer?.joinDate ?? todayISO());
  const [notes, setNotes] = useState(customer?.notes ?? "");
  const [schedule, setSchedule] = useState<CustomerSchedule>(customer?.schedule ?? emptySchedule);
  const [error, setError] = useState("");

  const updateSession = (session: Session, patch: Partial<CustomerSchedule["morning"]>) => {
    setSchedule((s) => ({ ...s, [session]: { ...s[session], ...patch } }));
  };

  const toggleWeekday = (day: number) => {
    setSchedule((s) => ({
      ...s,
      weeklyDays: s.weeklyDays.includes(day)
        ? s.weeklyDays.filter((d) => d !== day)
        : [...s.weeklyDays, day].sort(),
    }));
  };

  const handleSave = () => {
    if (!name.trim()) {
      setError("Customer name is required.");
      return;
    }
    if (!schedule.morning.enabled && !schedule.evening.enabled) {
      setError("Enable at least one of morning or evening delivery.");
      return;
    }
    if (schedule.frequency === "weekly" && schedule.weeklyDays.length === 0) {
      setError("Select at least one weekday.");
      return;
    }
    if (rate <= 0) {
      setError("Rate per litre must be greater than 0.");
      return;
    }

    if (customer) {
      updateCustomer({
        ...customer,
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        ratePerLitre: rate,
        joinDate,
        notes: notes.trim(),
        schedule,
      });
    } else {
      addCustomer({
        name: name.trim(),
        phone: phone.trim(),
        address: address.trim(),
        ratePerLitre: rate,
        joinDate,
        notes: notes.trim(),
        schedule,
        active: true,
      });
    }
    onClose();
  };

  return (
    <Modal title={customer ? "Edit Customer" : "Add Customer"} onClose={onClose} wide>
      <div className="grid gap-x-4 sm:grid-cols-2">
        <Field label="Name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sharma Ji" />
        </Field>
        <Field label="Phone">
          <Input value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="Optional" />
        </Field>
        <Field label="Address">
          <Input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Optional" />
        </Field>
        <Field label="Rate per litre (₹)">
          <Input
            type="number"
            min={1}
            value={rate}
            onChange={(e) => setRate(parseFloat(e.target.value) || 0)}
          />
        </Field>
        <Field label="Customer since">
          <Input type="date" value={joinDate} onChange={(e) => setJoinDate(e.target.value)} />
        </Field>
      </div>

      <div className="my-4 h-px" style={{ background: "var(--color-border)" }} />

      <p className="mb-2 text-sm font-semibold">Delivery schedule (auto-applies every matching day)</p>

      <div className="mb-3 flex flex-wrap gap-1.5">
        {(["daily", "alternate", "weekly"] as Frequency[]).map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setSchedule((s) => ({ ...s, frequency: f }))}
            className="rounded-full border px-3 py-1.5 text-xs font-medium capitalize"
            style={
              schedule.frequency === f
                ? { background: "var(--color-primary)", borderColor: "var(--color-primary)", color: "#fff" }
                : { borderColor: "var(--color-border)", color: "var(--color-text-muted)" }
            }
          >
            {f === "alternate" ? "Alternate days" : f}
          </button>
        ))}
      </div>

      {schedule.frequency === "weekly" && (
        <div className="mb-4 flex flex-wrap gap-1.5">
          {WEEKDAY_LABELS.map((label, idx) => (
            <button
              key={label}
              type="button"
              onClick={() => toggleWeekday(idx)}
              className="rounded-lg border px-2.5 py-1.5 text-xs font-medium"
              style={
                schedule.weeklyDays.includes(idx)
                  ? { background: "var(--color-accent)", borderColor: "var(--color-accent)", color: "#1a1a1a" }
                  : { borderColor: "var(--color-border)", color: "var(--color-text-muted)" }
              }
            >
              {label}
            </button>
          ))}
        </div>
      )}

      {schedule.frequency === "alternate" && (
        <Field
          label="Alternate-day anchor (a confirmed delivery date)"
          hint="Delivery happens every 2nd day counting from this date."
        >
          <Input
            type="date"
            value={schedule.alternateAnchor}
            onChange={(e) => setSchedule((s) => ({ ...s, alternateAnchor: e.target.value }))}
          />
        </Field>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {(["morning", "evening"] as Session[]).map((session) => (
          <div
            key={session}
            className="rounded-xl border p-3"
            style={{ borderColor: "var(--color-border)" }}
          >
            <label className="mb-2 flex items-center gap-2 text-sm font-medium capitalize">
              <input
                type="checkbox"
                checked={schedule[session].enabled}
                onChange={(e) => updateSession(session, { enabled: e.target.checked })}
              />
              {session} delivery
            </label>
            {schedule[session].enabled && (
              <QtyPicker
                value={schedule[session].qty}
                onChange={(qty) => updateSession(session, { qty })}
              />
            )}
          </div>
        ))}
      </div>

      <Field label="Notes" hint="Optional — allergies, gate code, standing instructions, etc.">
        <textarea
          value={notes}
          onChange={(e) => setNotes(e.target.value)}
          rows={2}
          className="w-full rounded-lg border px-3 py-2 text-sm outline-none"
          style={{ background: "var(--color-bg)", borderColor: "var(--color-border)", color: "var(--color-text)" }}
        />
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
        <Button onClick={handleSave}>{customer ? "Save changes" : "Add customer"}</Button>
      </div>
    </Modal>
  );
}
