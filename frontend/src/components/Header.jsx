
import React from "react";

export default function Header({ shortAddress, balance, network, loading, isConnected, isMetaMask, onConnect, onDisconnect }) {
  return (
    <header className="sticky top-0 z-50 border-b border-brand-border bg-brand-bg/80 backdrop-blur-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">

        {/* Logo */}
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-blue to-brand-cyan flex items-center justify-center">
            <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z"/>
            </svg>
          </div>
          <div>
            <p className="font-display font-bold text-lg leading-none text-grad">EduChain</p>
            <p className="text-[10px] font-mono text-brand-muted leading-none mt-0.5">Web3 Marketplace</p>
          </div>
        </div>

        {/* Wallet */}
        <div className="flex items-center gap-2">
          {isConnected ? (
            <>
              <span className="badge-blue hidden sm:inline-flex">
                <span className="dot-live w-1.5 h-1.5"/>
                {network?.name ?? "local"}
              </span>
              <span className="badge-muted hidden md:inline-flex font-mono">
                {balance} ETH
              </span>
              <div className="flex items-center gap-2 bg-brand-card border border-brand-border rounded-xl px-3 py-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400"/>
                <span className="font-mono text-xs text-brand-text">{shortAddress}</span>
              </div>
              <button onClick={onDisconnect}
                className="text-xs text-brand-muted hover:text-brand-text transition-colors">
                Disconnect
              </button>
            </>
          ) : (
            <button onClick={onConnect} disabled={loading || !isMetaMask}
              className="btn-primary">
              {loading ? (
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
              ) : (
                <svg className="w-4 h-4" viewBox="0 0 35 33" fill="none">
                  <path d="M32.96 1L19.37 10.7l2.45-5.76L32.96 1z" fill="#E17726"/>
                  <path d="M2.04 1l13.46 9.8-2.33-5.86L2.04 1z"    fill="#E27625"/>
                </svg>
              )}
              {loading ? "Connecting…" : !isMetaMask ? "Install MetaMask" : "Connect Wallet"}
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
