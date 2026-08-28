import { useRef, useState } from "react";
import { useApp } from "../../store/AppContext";
import { Button, Card, Field, Input, SectionTitle } from "../ui/primitives";
import { THEME_PRESETS } from "../../constants";
import type { AppState, ThemeId } from "../../types";
import { IconAlert, IconCheck, IconDownload, IconUpload } from "../icons";

export function SettingsPage() {
  const { state, updateSettings, importState, resetState } = useApp();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [importMsg, setImportMsg] = useState<{ type: "ok" | "err"; text: string } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  const handleExport = () => {
    const json = JSON.stringify(state, null, 2);
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `milk-diary-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 2000);
  };

  const handleImportFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Partial<AppState>;
        if (!Array.isArray(parsed.customers)) {
          throw new Error("File does not look like a valid Milk Diary backup.");
        }
        importState({
          customers: parsed.customers ?? [],
          overrides: parsed.overrides ?? {},
          expenses: parsed.expenses ?? [],
          payments: parsed.payments ?? {},
          settings: { ...state.settings, ...(parsed.settings ?? {}) },
        });
        setImportMsg({ type: "ok", text: "Backup restored successfully." });
      } catch (err) {
        setImportMsg({
          type: "err",
          text: err instanceof Error ? err.message : "Could not read this file.",
        });
      }
    };
    reader.onerror = () => setImportMsg({ type: "err", text: "Could not read this file." });
    reader.readAsText(file);
  };

  return (
    <div className="space-y-4 pb-24">
      <Card>
        <SectionTitle>Business details</SectionTitle>
        <Field label="Business name">
          <Input
            value={state.settings.businessName}
            onChange={(e) => updateSettings({ businessName: e.target.value })}
          />
        </Field>
        <Field label="Owner name">
          <Input
            value={state.settings.ownerName}
            onChange={(e) => updateSettings({ ownerName: e.target.value })}
          />
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Currency symbol">
            <Input
              value={state.settings.currency}
              onChange={(e) => updateSettings({ currency: e.target.value })}
            />
          </Field>
          <Field label="Default rate / litre" hint="Used as a starting point for new customers">
            <Input
              type="number"
              min={1}
              value={state.settings.defaultRate}
              onChange={(e) => updateSettings({ defaultRate: parseFloat(e.target.value) || 0 })}
            />
          </Field>
        </div>
      </Card>

      <Card>
        <SectionTitle>Appearance</SectionTitle>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
          {THEME_PRESETS.map((theme) => (
            <button
              key={theme.id}
              onClick={() => updateSettings({ theme: theme.id as ThemeId })}
              className="relative rounded-xl border p-3 text-left"
              style={{
                borderColor:
                  state.settings.theme === theme.id ? "var(--color-primary)" : "var(--color-border)",
                borderWidth: state.settings.theme === theme.id ? 2 : 1,
              }}
            >
              {state.settings.theme === theme.id && (
                <span
                  className="absolute right-2 top-2 rounded-full p-0.5"
                  style={{ background: "var(--color-primary)", color: "#fff" }}
                >
                  <IconCheck width={12} height={12} />
                </span>
              )}
              <div className="mb-2 flex gap-1">
                {theme.swatch.map((c) => (
                  <span key={c} className="h-4 w-4 rounded-full border" style={{ background: c }} />
                ))}
              </div>
              <p className="text-xs font-semibold">{theme.name}</p>
              <p className="text-[10px]" style={{ color: "var(--color-text-muted)" }}>
                {theme.description}
              </p>
            </button>
          ))}
        </div>
      </Card>

      <Card>
        <SectionTitle>Backup & restore</SectionTitle>
        <p className="mb-3 text-sm" style={{ color: "var(--color-text-muted)" }}>
          Export all customers, schedules, daily records, expenses and settings to a single file, or
          restore from a previous export.
        </p>
        <div className="flex flex-wrap gap-2">
          <Button onClick={handleExport}>
            <IconDownload width={16} height={16} /> Export backup (.json)
          </Button>
          <Button variant="secondary" onClick={() => fileInputRef.current?.click()}>
            <IconUpload width={16} height={16} /> Import backup
          </Button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json"
            className="hidden"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) handleImportFile(file);
              e.target.value = "";
            }}
          />
        </div>
        {importMsg && (
          <p
            className="mt-2 text-sm font-medium"
            style={{ color: importMsg.type === "ok" ? "var(--color-success)" : "var(--color-danger)" }}
          >
            {importMsg.text}
          </p>
        )}
        <div
          className="mt-4 flex items-start gap-2 rounded-lg p-3 text-xs"
          style={{ background: "var(--color-surface-alt)", color: "var(--color-text-muted)" }}
        >
          <IconAlert width={15} height={15} className="mt-0.5 shrink-0" />
          <p>
            Export/Import and PDF bills work by generating a file in the browser and triggering a
            download. This is confirmed to work in desktop/mobile browsers. Inside an APK built with
            a plain WebView wrapper, the download may not visibly save unless the app registers an
            Android <code>DownloadListener</code> (Capacitor and most WebView app builders, e.g. via
            the Filesystem/Share plugin, handle this correctly). If a download does nothing in your
            APK, use the "Preview instead" option on bills, or open the app in Chrome to export data.
          </p>
        </div>
      </Card>

      <Card>
        <SectionTitle>Danger zone</SectionTitle>
        {!confirmReset ? (
          <Button variant="danger" onClick={() => setConfirmReset(true)}>
            Reset all data
          </Button>
        ) : (
          <div>
            <p className="mb-2 text-sm font-medium" style={{ color: "var(--color-danger)" }}>
              This deletes every customer, delivery record and expense. Export a backup first if
              unsure. This cannot be undone.
            </p>
            <div className="flex gap-2">
              <Button variant="secondary" onClick={() => setConfirmReset(false)}>
                Cancel
              </Button>
              <Button
                variant="danger"
                onClick={() => {
                  resetState();
                  setConfirmReset(false);
                }}
              >
                Yes, delete everything
              </Button>
            </div>
          </div>
        )}
      </Card>
    </div>
  );
}
