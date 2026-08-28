import type {
  ButtonHTMLAttributes,
  CSSProperties,
  InputHTMLAttributes,
  LabelHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from "react";
import { cn } from "../../utils/cn";

export function Card({
  children,
  className,
  style,
}: {
  children: ReactNode;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <div
      className={cn("rounded-2xl border p-4 shadow-sm", className)}
      style={{
        background: "var(--color-surface)",
        borderColor: "var(--color-border)",
        ...style,
      }}
    >
      {children}
    </div>
  );
}

export function Button({
  variant = "primary",
  className,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: "primary" | "secondary" | "ghost" | "danger" }) {
  const styles: Record<string, string> = {
    primary: "text-white",
    secondary: "",
    ghost: "",
    danger: "text-white",
  };
  const style: Record<string, string> =
    variant === "primary"
      ? { background: "var(--color-primary)" }
      : variant === "danger"
      ? { background: "var(--color-danger)" }
      : variant === "secondary"
      ? { background: "var(--color-surface-alt)", color: "var(--color-text)" }
      : { color: "var(--color-text)" };
  return (
    <button
      className={cn(
        "inline-flex items-center justify-center gap-1.5 rounded-xl px-3.5 py-2 text-sm font-medium transition active:scale-[0.98] disabled:opacity-50",
        styles[variant],
        className
      )}
      style={style}
      {...props}
    />
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <label className="mb-3 block text-sm">
      <span className="mb-1 block font-medium" style={{ color: "var(--color-text)" }}>
        {label}
      </span>
      {children}
      {hint && (
        <span className="mt-1 block text-xs" style={{ color: "var(--color-text-muted)" }}>
          {hint}
        </span>
      )}
    </label>
  );
}

export function Input(props: InputHTMLAttributes<HTMLInputElement>) {
  return (
    <input
      {...props}
      className={cn(
        "w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2",
        props.className
      )}
      style={{
        background: "var(--color-bg)",
        borderColor: "var(--color-border)",
        color: "var(--color-text)",
        ...(props.style || {}),
      }}
    />
  );
}

export function Select(props: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <select
      {...props}
      className={cn("w-full rounded-lg border px-3 py-2 text-sm outline-none", props.className)}
      style={{
        background: "var(--color-bg)",
        borderColor: "var(--color-border)",
        color: "var(--color-text)",
      }}
    />
  );
}

export function Pill({
  active,
  children,
  onClick,
}: {
  active?: boolean;
  children: ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="rounded-full border px-3 py-1.5 text-xs font-medium transition"
      style={
        active
          ? { background: "var(--color-primary)", borderColor: "var(--color-primary)", color: "#fff" }
          : {
              background: "var(--color-surface)",
              borderColor: "var(--color-border)",
              color: "var(--color-text-muted)",
            }
      }
    >
      {children}
    </button>
  );
}

export function SectionTitle({ children, action }: { children: ReactNode; action?: ReactNode }) {
  return (
    <div className="mb-3 flex items-center justify-between">
      <h3 className="text-sm font-semibold uppercase tracking-wide" style={{ color: "var(--color-text-muted)" }}>
        {children}
      </h3>
      {action}
    </div>
  );
}

export function EmptyState({ icon, title, description }: { icon?: ReactNode; title: string; description?: string }) {
  return (
    <div
      className="flex flex-col items-center justify-center gap-2 rounded-2xl border border-dashed p-10 text-center"
      style={{ borderColor: "var(--color-border)", color: "var(--color-text-muted)" }}
    >
      {icon}
      <p className="font-medium" style={{ color: "var(--color-text)" }}>
        {title}
      </p>
      {description && <p className="max-w-xs text-sm">{description}</p>}
    </div>
  );
}

export function LabelSmall(props: LabelHTMLAttributes<HTMLLabelElement>) {
  return <label {...props} className={cn("text-xs font-medium", props.className)} />;
}
