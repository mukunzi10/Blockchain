
import React from "react";

const short = (a) => `${a.slice(0,6)}…${a.slice(-4)}`;

export default function ResourceCard({ resource: r, isOwned, isMine, onPurchase }) {
  return (
    <div className={`card-hover flex flex-col gap-3 animate-fadeIn
      ${isOwned ? "border-emerald-500/25" : ""}
      ${isMine  ? "border-brand-blue/25"  : ""}`}>

      <div className="flex items-start justify-between gap-2">
        <span className="font-mono text-[10px] text-brand-muted">#{r.id}</span>
        <div className="flex flex-wrap gap-1 justify-end">
          {isOwned && <span className="badge-green">✓ Owned</span>}
          {isMine  && <span className="badge-blue">My listing</span>}
          {!r.isActive && <span className="badge-red">Inactive</span>}
        </div>
      </div>

      <h3 className="font-display font-semibold text-brand-text text-base leading-snug">
        {r.title}
      </h3>

      <p className="text-brand-sub text-sm leading-relaxed line-clamp-2 flex-1">
        {r.description || "No description."}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-brand-border text-sm">
        <span className="font-mono font-medium text-brand-blue">{r.price} ETH</span>
        <span className="text-[11px] text-brand-muted font-mono">{short(r.lecturer)}</span>
      </div>

      <p className="text-[11px] font-mono text-brand-muted">
        {r.totalSales} sale{r.totalSales !== "1" ? "s" : ""}
      </p>

      {isOwned ? (
        <a href={`https://ipfs.io/ipfs/${r.contentHash}`} target="_blank" rel="noreferrer"
           className="btn-success w-full">
          Access content →
        </a>
      ) : !isMine && (
        <button onClick={() => onPurchase(r)} className="btn-primary w-full">
          Purchase · {r.price} ETH
        </button>
      )}
    </div>
  );
}
