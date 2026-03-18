
import React, { useState } from "react";

const INIT = { title: "", description: "", contentHash: "", price: "" };

export default function PublishForm({ onPublish }) {
  const [form, setForm]    = useState(INIT);
  const [busy, setBusy]    = useState(false);
  const s = (k) => (e) => setForm((f) => ({ ...f, [k]: e.target.value }));

  const handle = async (e) => {
    e.preventDefault();
    setBusy(true);
    const ok = await onPublish(form);
    if (ok) setForm(INIT);
    setBusy(false);
  };

  const earning = form.price ? (parseFloat(form.price) * 0.95).toFixed(4) : null;

  return (
    <div className="max-w-xl">
      <h2 className="stitle mb-1">Publish a resource</h2>
      <p className="text-brand-sub text-sm mb-6">
        Share your knowledge. Students pay ETH — you keep 95%, we keep 5%.
      </p>

      <form onSubmit={handle} className="space-y-5">
        <div>
          <label className="slabel">Title *</label>
          <input type="text" required className="field" placeholder="e.g. Introduction to Solidity"
            value={form.title} onChange={s("title")}/>
        </div>
        <div>
          <label className="slabel">Description</label>
          <textarea rows={3} className="field resize-none" placeholder="What will students learn?"
            value={form.description} onChange={s("description")}/>
        </div>
        <div>
          <label className="slabel">IPFS content hash *</label>
          <input type="text" required className="field font-mono text-xs"
            placeholder="Qm… (upload your file to ipfs.io first)"
            value={form.contentHash} onChange={s("contentHash")}/>
          <p className="text-[11px] text-brand-muted mt-1.5">
            Upload to{" "}
            <a href="https://app.pinata.cloud" target="_blank" rel="noreferrer" className="text-brand-blue hover:underline">Pinata</a>
            {" "}and paste the CID here.
          </p>
        </div>
        <div>
          <label className="slabel">Price (ETH) *</label>
          <div className="relative">
            <input type="number" required step="0.001" min="0.001" className="field pr-14"
              placeholder="0.01" value={form.price} onChange={s("price")}/>
            <span className="absolute right-4 top-1/2 -translate-y-1/2 font-mono text-xs text-brand-muted">ETH</span>
          </div>
          {earning && (
            <p className="text-[11px] text-brand-sub mt-1.5">
              You receive <span className="font-mono text-brand-amber font-medium">{earning} ETH</span> per sale
            </p>
          )}
        </div>
        <button type="submit" disabled={busy} className="btn-primary w-full py-3">
          {busy ? (
            <><svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/></svg>Publishing…</>
          ) : "Publish on-chain"}
        </button>
      </form>
    </div>
  );
}
