// frontend/src/App.jsx
import React, { useEffect, useState } from "react";
import { useWallet }      from "./hooks/useWallet";
import { useMarketplace } from "./hooks/useMarketplace";
import Header        from "./components/Header";
import TxBanner      from "./components/TxBanner";
import ConnectPrompt from "./components/ConnectPrompt";
import StatsBar      from "./components/StatsBar";
import ResourceCard  from "./components/ResourceCard";
import PublishForm   from "./components/PublishForm";

const TABS = [
  { id: "browse",  label: "Browse",       path: "M4 6h16M4 10h16M4 14h16M4 18h7" },
  { id: "publish", label: "Publish",      path: "M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" },
  { id: "library", label: "My Library",   path: "M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.747 0-3.332.477-4.5 1.253" },
  { id: "mine",    label: "My Listings",  path: "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" },
];

function Empty({ icon, title, sub, action }) {
  return (
    <div className="card text-center py-16 animate-fadeIn">
      <div className="text-5xl mb-4">{icon}</div>
      <h3 className="font-display font-semibold text-brand-text text-lg mb-2">{title}</h3>
      <p className="text-brand-sub text-sm mb-6 max-w-xs mx-auto">{sub}</p>
      {action && <button onClick={action.fn} className="btn-primary">{action.label}</button>}
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="card space-y-3">
      <div className="skeleton h-3 w-16"/>
      <div className="skeleton h-5 w-3/4"/>
      <div className="skeleton h-3 w-full"/>
      <div className="skeleton h-3 w-2/3"/>
      <div className="skeleton h-9 w-full mt-2"/>
    </div>
  );
}

export default function App() {
  const wallet = useWallet();
  const mp     = useMarketplace(wallet.contract, wallet.account, wallet.refreshBalance);
  const [tab, setTab] = useState("browse");

  useEffect(() => {
    if (wallet.isConnected) mp.loadResources();
    // eslint-disable-next-line
  }, [wallet.isConnected, wallet.account]);

  const ownedList     = mp.resources.filter(r => mp.ownedIds.includes(r.id));
  const myListings    = mp.resources.filter(r =>
    r.lecturer.toLowerCase() === wallet.account?.toLowerCase()
  );

  return (
    <div className="min-h-screen bg-brand-bg font-body">

      {/* Subtle background grid */}
      <div className="fixed inset-0 pointer-events-none"
        style={{
          backgroundImage: "linear-gradient(rgba(59,130,246,0.03) 1px,transparent 1px),linear-gradient(90deg,rgba(59,130,246,0.03) 1px,transparent 1px)",
          backgroundSize: "40px 40px"
        }}
      />

      {/* Top glow */}
      <div className="fixed top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] pointer-events-none"
        style={{ background: "radial-gradient(ellipse at 50% 0%,rgba(59,130,246,0.08),transparent 70%)" }}
      />

      <Header
        shortAddress={wallet.shortAddress}
        balance={wallet.balance}
        network={wallet.network}
        loading={wallet.loading}
        isConnected={wallet.isConnected}
        isMetaMask={wallet.isMetaMask}
        onConnect={wallet.connectWallet}
        onDisconnect={wallet.disconnectWallet}
      />

      <main className="relative max-w-7xl mx-auto px-4 sm:px-6 py-6 space-y-5">

        {/* Wallet error */}
        {wallet.error && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20
                          text-red-400 text-sm font-mono">
            ⚠ {wallet.error}
          </div>
        )}

        {/* Not connected */}
        {!wallet.isConnected && (
          <ConnectPrompt
            onConnect={wallet.connectWallet}
            loading={wallet.loading}
            error={wallet.error}
            isMetaMask={wallet.isMetaMask}
          />
        )}

        {/* Connected */}
        {wallet.isConnected && (
          <>
            {/* Stats bar */}
            <StatsBar
              contract={wallet.contract}
              totalResources={mp.resources.length}
              ownedCount={mp.ownedIds.length}
            />

            {/* TX notification */}
            {mp.tx && <TxBanner tx={mp.tx} onClose={mp.clearTx}/>}

            {/* Tab bar */}
            <div className="flex items-center gap-1 p-1 bg-brand-surface
                            border border-brand-border rounded-2xl w-fit">
              {TABS.map(t => (
                <button key={t.id}
                  onClick={() => setTab(t.id)}
                  className={tab === t.id ? "tab-on" : "tab-off"}>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d={t.path}/>
                  </svg>
                  <span className="hidden sm:inline">{t.label}</span>
                  {t.id === "library" && mp.ownedIds.length > 0 && (
                    <span className="badge-green text-[10px] px-1.5 py-0">{mp.ownedIds.length}</span>
                  )}
                  {t.id === "mine" && myListings.length > 0 && (
                    <span className="badge-blue text-[10px] px-1.5 py-0">{myListings.length}</span>
                  )}
                </button>
              ))}
            </div>

            {/* ── BROWSE ───────────────────────────────────────────── */}
            {tab === "browse" && (
              <section className="animate-fadeUp space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="stitle">Marketplace</h2>
                    <p className="text-brand-sub text-sm mt-0.5">
                      {mp.resources.length} resource{mp.resources.length !== 1 ? "s" : ""} available
                    </p>
                  </div>
                  <button onClick={mp.loadResources} disabled={mp.loading}
                    className="btn-ghost flex items-center gap-2 text-sm">
                    <svg className={`w-3.5 h-3.5 ${mp.loading ? "animate-spin" : ""}`}
                         fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                        d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11
                           11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"/>
                    </svg>
                    Refresh
                  </button>
                </div>

                {mp.loading && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {[1,2,3].map(i => <SkeletonCard key={i}/>)}
                  </div>
                )}

                {!mp.loading && mp.resources.length === 0 && (
                  <Empty icon="📭" title="No resources yet"
                    sub="Be the first to publish a learning resource."
                    action={{ label: "Publish now", fn: () => setTab("publish") }}/>
                )}

                {!mp.loading && mp.resources.length > 0 && (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {mp.resources.map(r => (
                      <ResourceCard key={r.id} resource={r}
                        isOwned={mp.ownedIds.includes(r.id)}
                        isMine={r.lecturer.toLowerCase() === wallet.account?.toLowerCase()}
                        onPurchase={mp.purchaseResource}/>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ── PUBLISH ──────────────────────────────────────────── */}
            {tab === "publish" && (
              <section className="animate-fadeUp">
                <PublishForm onPublish={mp.publishResource}/>
              </section>
            )}

            {/* ── MY LIBRARY ───────────────────────────────────────── */}
            {tab === "library" && (
              <section className="animate-fadeUp space-y-4">
                <div>
                  <h2 className="stitle">My Library</h2>
                  <p className="text-brand-sub text-sm mt-0.5">Resources you have purchased</p>
                </div>
                {ownedList.length === 0 ? (
                  <Empty icon="🎓" title="Your library is empty"
                    sub="Purchase resources from the marketplace to access them here."
                    action={{ label: "Browse resources", fn: () => setTab("browse") }}/>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {ownedList.map(r => (
                      <ResourceCard key={r.id} resource={r}
                        isOwned={true} isMine={false} onPurchase={() => {}}/>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ── MY LISTINGS ──────────────────────────────────────── */}
            {tab === "mine" && (
              <section className="animate-fadeUp space-y-4">
                <div>
                  <h2 className="stitle">My Listings</h2>
                  <p className="text-brand-sub text-sm mt-0.5">Resources you have published</p>
                </div>
                {myListings.length === 0 ? (
                  <Empty icon="📝" title="No listings yet"
                    sub="Publish a resource to start earning ETH."
                    action={{ label: "Publish now", fn: () => setTab("publish") }}/>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myListings.map(r => (
                      <div key={r.id} className="flex flex-col gap-2">
                        <ResourceCard resource={r} isOwned={false} isMine={true} onPurchase={() => {}}/>
                        {r.isActive && (
                          <button onClick={() => mp.deactivateResource(r.id)} className="btn-danger w-full text-sm">
                            Deactivate listing
                          </button>
                        )}
                        {!r.isActive && (
                          <span className="badge-red mx-auto text-xs">Deactivated</span>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}
          </>
        )}
      </main>

      <footer className="relative border-t border-brand-border mt-16 py-8 text-center space-y-1">
        <p className="font-mono text-xs text-brand-muted">
          EduChain Marketplace · Solidity + Hardhat + React + Tailwind CSS + ethers.js
        </p>
        <p className="font-mono text-xs text-brand-muted">
          5% platform commission · All transactions on-chain
        </p>
      </footer>
    </div>
  );
}
