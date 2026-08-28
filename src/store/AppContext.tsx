import { createContext, useContext, useEffect, useMemo, useReducer } from "react";
import type { ReactNode } from "react";
import type {
  AppSettings,
  AppState,
  Customer,
  DeliveryOverride,
  Expense,
  PaymentRecord,
  Session,
} from "../types";
import { generateId } from "../utils/id";
import { overrideKey } from "../utils/scheduling";
import { todayISO } from "../utils/date";

const STORAGE_KEY = "milkdiary_state_v1";

const defaultSettings: AppSettings = {
  businessName: "My Milk Diary",
  ownerName: "",
  currency: "\u20B9",
  defaultRate: 60,
  theme: "dairyFresh",
};

const defaultState: AppState = {
  customers: [],
  overrides: {},
  expenses: [],
  payments: {},
  settings: defaultSettings,
};

type Action =
  | { type: "ADD_CUSTOMER"; payload: Customer }
  | { type: "UPDATE_CUSTOMER"; payload: Customer }
  | { type: "DELETE_CUSTOMER"; payload: { id: string } }
  | { type: "SET_OVERRIDE"; payload: DeliveryOverride }
  | { type: "REMOVE_OVERRIDE"; payload: { customerId: string; date: string; session: Session } }
  | { type: "ADD_EXPENSE"; payload: Expense }
  | { type: "UPDATE_EXPENSE"; payload: Expense }
  | { type: "DELETE_EXPENSE"; payload: { id: string } }
  | { type: "SET_PAYMENT"; payload: PaymentRecord }
  | { type: "UPDATE_SETTINGS"; payload: Partial<AppSettings> }
  | { type: "IMPORT_STATE"; payload: AppState }
  | { type: "RESET_STATE" };

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case "ADD_CUSTOMER":
      return { ...state, customers: [...state.customers, action.payload] };
    case "UPDATE_CUSTOMER":
      return {
        ...state,
        customers: state.customers.map((c) => (c.id === action.payload.id ? action.payload : c)),
      };
    case "DELETE_CUSTOMER":
      return {
        ...state,
        customers: state.customers.filter((c) => c.id !== action.payload.id),
        overrides: Object.fromEntries(
          Object.entries(state.overrides).filter(([, o]) => o.customerId !== action.payload.id)
        ),
      };
    case "SET_OVERRIDE": {
      const key = overrideKey(action.payload.customerId, action.payload.date, action.payload.session);
      return { ...state, overrides: { ...state.overrides, [key]: action.payload } };
    }
    case "REMOVE_OVERRIDE": {
      const key = overrideKey(action.payload.customerId, action.payload.date, action.payload.session);
      const next = { ...state.overrides };
      delete next[key];
      return { ...state, overrides: next };
    }
    case "ADD_EXPENSE":
      return { ...state, expenses: [...state.expenses, action.payload] };
    case "UPDATE_EXPENSE":
      return {
        ...state,
        expenses: state.expenses.map((e) => (e.id === action.payload.id ? action.payload : e)),
      };
    case "DELETE_EXPENSE":
      return { ...state, expenses: state.expenses.filter((e) => e.id !== action.payload.id) };
    case "SET_PAYMENT": {
      const key = `${action.payload.customerId}|${action.payload.monthKey}`;
      return { ...state, payments: { ...state.payments, [key]: action.payload } };
    }
    case "UPDATE_SETTINGS":
      return { ...state, settings: { ...state.settings, ...action.payload } };
    case "IMPORT_STATE":
      return action.payload;
    case "RESET_STATE":
      return defaultState;
    default:
      return state;
  }
}

function loadInitialState(): AppState {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultState;
    const parsed = JSON.parse(raw);
    return {
      customers: parsed.customers ?? [],
      overrides: parsed.overrides ?? {},
      expenses: parsed.expenses ?? [],
      payments: parsed.payments ?? {},
      settings: { ...defaultSettings, ...(parsed.settings ?? {}) },
    };
  } catch {
    return defaultState;
  }
}

interface AppContextValue {
  state: AppState;
  addCustomer: (c: Omit<Customer, "id" | "createdAt">) => void;
  updateCustomer: (c: Customer) => void;
  deleteCustomer: (id: string) => void;
  setOverride: (o: DeliveryOverride) => void;
  removeOverride: (customerId: string, date: string, session: "morning" | "evening") => void;
  addExpense: (e: Omit<Expense, "id">) => void;
  updateExpense: (e: Expense) => void;
  deleteExpense: (id: string) => void;
  setPayment: (p: PaymentRecord) => void;
  updateSettings: (s: Partial<AppSettings>) => void;
  importState: (s: AppState) => void;
  resetState: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined as unknown as AppState, loadInitialState);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // localStorage may be unavailable (private mode / quota) — data stays in-memory for this session.
    }
  }, [state]);

  const value = useMemo<AppContextValue>(
    () => ({
      state,
      addCustomer: (c) =>
        dispatch({
          type: "ADD_CUSTOMER",
          payload: { ...c, id: generateId("cust"), createdAt: todayISO() },
        }),
      updateCustomer: (c) => dispatch({ type: "UPDATE_CUSTOMER", payload: c }),
      deleteCustomer: (id) => dispatch({ type: "DELETE_CUSTOMER", payload: { id } }),
      setOverride: (o) => dispatch({ type: "SET_OVERRIDE", payload: o }),
      removeOverride: (customerId, date, session) =>
        dispatch({ type: "REMOVE_OVERRIDE", payload: { customerId, date, session } }),
      addExpense: (e) => dispatch({ type: "ADD_EXPENSE", payload: { ...e, id: generateId("exp") } }),
      updateExpense: (e) => dispatch({ type: "UPDATE_EXPENSE", payload: e }),
      deleteExpense: (id) => dispatch({ type: "DELETE_EXPENSE", payload: { id } }),
      setPayment: (p) => dispatch({ type: "SET_PAYMENT", payload: p }),
      updateSettings: (s) => dispatch({ type: "UPDATE_SETTINGS", payload: s }),
      importState: (s) => dispatch({ type: "IMPORT_STATE", payload: s }),
      resetState: () => dispatch({ type: "RESET_STATE" }),
    }),
    [state]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used within AppProvider");
  return ctx;
}
