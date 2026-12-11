import React from 'react';
import { X } from 'lucide-react';

export function Modal({ open, title, onClose, children }) {
  if (!open) return null;
  return (
    <div
      role="dialog"
      aria-modal="true"
      onClick={(e) => e.target === e.currentTarget && onClose()}
      className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-[2px] md:p-8"
    >
      <div className="my-auto w-full max-w-2xl rounded-2xl border border-white/10 bg-dash-card text-dash-text shadow-2xl">
        <div className="flex items-center justify-between border-b border-white/[0.08] px-6 py-4">
          <h3 className="text-[17px] font-medium text-dash-text">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            aria-label="Kapat"
            className="inline-flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg text-dash-muted hover:bg-dash-raised hover:text-dash-text"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>
        <div className="p-6">{children}</div>
      </div>
    </div>
  );
}

export function Field({ label, hint, children }) {
  return (
    <label className="grid gap-1.5 text-[13px] text-dash-text-2">
      <span>{label}</span>
      {children}
      {hint && <span className="text-[12px] text-dash-muted">{hint}</span>}
    </label>
  );
}

export const inputCls =
  'h-9 w-full rounded-lg border border-white/[0.09] bg-dash-raised px-3 text-[14px] text-dash-text placeholder:text-dash-muted focus:border-sun focus:outline-none';

export const textareaCls =
  'w-full rounded-lg border border-white/[0.09] bg-dash-raised p-3 text-[14px] text-dash-text placeholder:text-dash-muted focus:border-sun focus:outline-none';

export function PrimaryBtn({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg bg-sun px-3.5 text-[13px] font-medium text-ink transition-colors duration-150 hover:bg-[#ffd05b] disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function GhostBtn({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg border border-white/10 bg-dash-raised px-3 text-[13px] font-medium text-dash-text transition-colors duration-150 hover:border-white/20 hover:bg-[#2a2a2d] disabled:opacity-50 ${className}`}
    >
      {children}
    </button>
  );
}

export function DangerBtn({ children, className = '', ...props }) {
  return (
    <button
      {...props}
      className={`inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-white/10 px-2.5 text-[12px] text-[#e5484d] transition-colors duration-150 hover:border-[#e5484d]/40 hover:bg-[#e5484d]/10 ${className}`}
    >
      {children}
    </button>
  );
}

export function StatusDot({ active, label }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-mono text-[12px] text-dash-text-2">
      <span className={`h-2 w-2 rounded-full ${active ? 'bg-[#4cc38a]' : 'bg-dash-muted'}`} />
      <span>{label}</span>
    </span>
  );
}
