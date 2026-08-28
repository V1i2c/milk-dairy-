import type { ReactNode } from "react";
import { IconX } from "../icons";

export function Modal({
  title,
  onClose,
  children,
  wide,
}: {
  title: string;
  onClose: () => void;
  children: ReactNode;
  wide?: boolean;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div
        className={`flex max-h-[92vh] w-full ${
          wide ? "sm:max-w-2xl" : "sm:max-w-md"
        } flex-col overflow-hidden rounded-t-2xl sm:rounded-2xl`}
        style={{ background: "var(--color-surface)", color: "var(--color-text)" }}
      >
        <div
          className="flex items-center justify-between border-b px-5 py-4"
          style={{ borderColor: "var(--color-border)" }}
        >
          <h2 className="text-base font-semibold">{title}</h2>
          <button
            onClick={onClose}
            className="rounded-full p-1.5 opacity-70 transition hover:opacity-100"
            style={{ background: "var(--color-surface-alt)" }}
            aria-label="Close"
          >
            <IconX width={16} height={16} />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
}
