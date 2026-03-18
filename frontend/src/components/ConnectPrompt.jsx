
import React from "react";

export default function ConnectPrompt({ onConnect, loading, error, isMetaMask }) {
  return (
    <div className="min-h-[72vh] flex items-center justify-center p-6">
      <div className="text-center max-w-sm animate-fadeUp">

        {/* Animated ring */}
        <div className="relative w-28 h-28 mx-auto mb-8">
          <div className="absolute inset-0 rounded-full border border-brand-blue/20 animate-ping"/>
          <div className="absolute inset-2 rounded-full border border-brand-blue/30 animate-ping" style={{animationDelay:"0.3s"}}/>
          <div className="absolute inset-0 rounded-full bg-brand-blue/5 border border-brand-blue/20 flex items-center justify-center">
            <svg className="w-12 h-12 text-brand-blue" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5}
                d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2
                   2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
          </div>
        </div>

        <h2 className="font-display font-bold text-2xl text-brand-text mb-2">
          Connect your wallet
        </h2>
        <p className="text-brand-sub text-sm mb-8 leading-relaxed">
          Connect MetaMask to browse, publish, and purchase
          learning resources on the blockchain.
        </p>

        {error && (
          <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/20
                          text-red-400 text-xs font-mono text-left leading-relaxed">
            {error}
          </div>
        )}

        {!isMetaMask ? (
          <a href="https://metamask.io" target="_blank" rel="noreferrer"
             className="btn-primary w-full py-3">
            Install MetaMask →
          </a>
        ) : (
          <button onClick={onConnect} disabled={loading}
            className="btn-primary w-full py-3">
            {loading ? (
              <>
                <svg className="w-4 h-4 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
                </svg>
                Connecting…
              </>
            ) : "Connect MetaMask"}
          </button>
        )}

        <p className="mt-4 text-xs text-brand-muted">
          New to MetaMask?{" "}
          <a href="https://metamask.io/learn/" target="_blank" rel="noreferrer"
             className="text-brand-blue hover:underline">
            Learn how to get started →
          </a>
        </p>
      </div>
    </div>
  );
}
