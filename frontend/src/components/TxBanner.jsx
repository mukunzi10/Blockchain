
import React from "react";

const CFG = {
  pending: { cls: "bg-blue-500/10 border-blue-500/25 text-blue-300",     icon: "spin"  },
  success: { cls: "bg-emerald-500/10 border-emerald-500/25 text-emerald-300", icon: "check" },
  error:   { cls: "bg-red-500/10 border-red-500/25 text-red-300",         icon: "warn"  },
};

export default function TxBanner({ tx, onClose }) {
  if (!tx) return null;
  const { cls, icon } = CFG[tx.type] ?? CFG.pending;
  return (
    <div className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-xs font-mono animate-fadeUp ${cls}`}>
      {icon === "spin"  && <svg className="w-3.5 h-3.5 animate-spin shrink-0" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>}
      {icon === "check" && <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7"/></svg>}
      {icon === "warn"  && <svg className="w-3.5 h-3.5 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/></svg>}
      <span className="flex-1">{tx.message}</span>
      <button onClick={onClose} className="opacity-50 hover:opacity-100 transition-opacity text-base leading-none ml-1">×</button>
    </div>
  );
}
