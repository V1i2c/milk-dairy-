import { useEffect, useState } from "react";
import type { ReactElement } from "react";
import { AppProvider, useApp } from "./store/AppContext";
import { applyTheme } from "./utils/theme";
import type { Tab } from "./types";
import { Dashboard } from "./components/Dashboard";
import { CustomerList } from "./components/customers/CustomerList";
import { DailyLog } from "./components/daily/DailyLog";
import { CustomerCalendar } from "./components/calendar/CustomerCalendar";
import { Billing } from "./components/billing/Billing";
import { Expenses } from "./components/expenses/Expenses";
import { SettingsPage } from "./components/settings/SettingsPage";
import {
  IconCalendar,
  IconDroplet,
  IconHome,
  IconReceipt,
  IconSettings,
  IconUsers,
  IconWallet,
} from "./components/icons";

const NAV_ITEMS: { tab: Tab; label: string; icon: (p: { width?: number; height?: number }) => ReactElement }[] = [
  { tab: "dashboard", label: "Home", icon: (p) => <IconHome {...p} /> },
  { tab: "customers", label: "Customers", icon: (p) => <IconUsers {...p} /> },
  { tab: "daily", label: "Daily", icon: (p) => <IconCalendar {...p} /> },
  { tab: "calendar", label: "Track", icon: (p) => <IconDroplet {...p} /> },
  { tab: "billing", label: "Billing", icon: (p) => <IconReceipt {...p} /> },
  { tab: "expenses", label: "Expenses", icon: (p) => <IconWallet {...p} /> },
  { tab: "settings", label: "Settings", icon: (p) => <IconSettings {...p} /> },
];

function Shell() {
  const { state } = useApp();
  const [tab, setTab] = useState<Tab>("dashboard");
  const [calendarCustomerId, setCalendarCustomerId] = useState<string | null>(null);

  useEffect(() => {
    applyTheme(state.settings.theme);
  }, [state.settings.theme]);

  useEffect(() => {
    if (!calendarCustomerId && state.customers.length > 0) {
      setCalendarCustomerId(state.customers[0].id);
    }
  }, [state.customers, calendarCustomerId]);

  const openCalendar = (id: string) => {
    setCalendarCustomerId(id);
    setTab("calendar");
  };

  return (
    <div className="min-h-screen" style={{ background: "var(--color-bg)", color: "var(--color-text)" }}>
      <header
        className="sticky top-0 z-30 flex items-center gap-2 border-b px-4 py-3.5"
        style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
      >
        <span
          className="flex h-9 w-9 items-center justify-center rounded-xl text-white"
          style={{ background: "var(--color-primary)" }}
        >
          <IconDroplet width={18} height={18} />
        </span>
        <div className="min-w-0">
          <h1 className="truncate text-sm font-bold leading-tight">{state.settings.businessName}</h1>
          <p className="truncate text-[11px]" style={{ color: "var(--color-text-muted)" }}>
            Daily milk delivery ledger
          </p>
        </div>
      </header>

      <main className="mx-auto max-w-2xl px-4 pt-4">
        {tab === "dashboard" && <Dashboard onNavigate={setTab} />}
        {tab === "customers" && <CustomerList onOpenCalendar={openCalendar} />}
        {tab === "daily" && <DailyLog />}
        {tab === "calendar" && (
          <CustomerCalendar selectedCustomerId={calendarCustomerId} onSelectCustomer={setCalendarCustomerId} />
        )}
        {tab === "billing" && <Billing />}
        {tab === "expenses" && <Expenses />}
        {tab === "settings" && <SettingsPage />}
      </main>

      <nav
        className="fixed inset-x-0 bottom-0 z-30 border-t"
        style={{ background: "var(--color-surface)", borderColor: "var(--color-border)" }}
      >
        <div className="mx-auto grid max-w-2xl grid-cols-7">
          {NAV_ITEMS.map((item) => {
            const active = tab === item.tab;
            return (
              <button
                key={item.tab}
                onClick={() => setTab(item.tab)}
                className="flex flex-col items-center gap-0.5 py-2.5 text-[10px] font-medium"
                style={{ color: active ? "var(--color-primary)" : "var(--color-text-muted)" }}
              >
                {item.icon({ width: 18, height: 18 })}
                {item.label}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Shell />
    </AppProvider>
  );
}
