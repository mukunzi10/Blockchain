
import React, { useEffect, useState } from "react";
import { ethers } from "ethers";

export default function StatsBar({ contract, totalResources, ownedCount }) {
  const [commBal, setCommBal] = useState("0");

  useEffect(() => {
    if (!contract) return;
    contract.getContractBalance()
      .then((b) => setCommBal(parseFloat(ethers.formatEther(b)).toFixed(4)))
      .catch(() => {});
  }, [contract]);

  const stats = [
    { icon: "📚", label: "Resources",       value: totalResources },
    { icon: "🎓", label: "My purchases",    value: ownedCount },
    { icon: "💰", label: "Platform pool",   value: `${commBal} ETH` },
    { icon: "📊", label: "Commission",      value: "5%" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
      {stats.map((s) => (
        <div key={s.label} className="stat">
          <div className="flex items-center gap-1.5 mb-1">
            <span className="text-sm">{s.icon}</span>
            <span className="text-[10px] font-mono uppercase tracking-widest text-brand-sub">{s.label}</span>
          </div>
          <p className="font-display font-bold text-lg text-brand-text">{s.value}</p>
        </div>
      ))}
    </div>
  );
}
