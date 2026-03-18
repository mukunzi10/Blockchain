// frontend/src/hooks/useMarketplace.js
import { useState, useCallback } from "react";
import { ethers }                from "ethers";

export function useMarketplace(contract, account, refreshBalance) {
  const [resources,    setResources]    = useState([]);
  const [ownedIds,     setOwnedIds]     = useState([]);
  const [publishedIds, setPublishedIds] = useState([]);
  const [loading,      setLoading]      = useState(false);
  const [tx,           setTx]           = useState(null);
  // tx shape: { type: "pending"|"success"|"error", message: string }

  const notify  = (type, message) => setTx({ type, message });
  const clearTx = ()              => setTx(null);

  // ── Load all active resources from the chain ──────────────────────────────
  const loadResources = useCallback(async () => {
    if (!contract) return;
    setLoading(true);
    try {
      const ids     = await contract.getAllActiveIds();
      const details = await Promise.all(ids.map((id) => contract.getResource(id)));

      setResources(details.map((r) => ({
        id:          r.id.toString(),
        title:       r.title,
        description: r.description,
        contentHash: r.contentHash,
        price:       ethers.formatEther(r.price),  // "0.05" ETH string
        priceWei:    r.price,                       // BigInt for contract call
        lecturer:    r.lecturer,
        isActive:    r.isActive,
        totalSales:  r.totalSales.toString(),
      })));

      if (account) {
        const owned     = await contract.getOwnedIds(account);
        const published = await contract.getPublishedIds(account);
        setOwnedIds(owned.map((i) => i.toString()));
        setPublishedIds(published.map((i) => i.toString()));
      }
    } catch (err) {
      console.error("loadResources:", err);
    } finally {
      setLoading(false);
    }
  }, [contract, account]);

  // ── Publish a new resource ────────────────────────────────────────────────
  const publishResource = useCallback(async ({ title, description, contentHash, price }) => {
    if (!contract) return false;
    notify("pending", "Waiting for MetaMask confirmation…");
    try {
      const priceWei = ethers.parseEther(price);
      const txn      = await contract.publishResource(title, description, contentHash, priceWei);
      notify("pending", "Transaction sent — waiting for block confirmation…");
      await txn.wait();
      notify("success", `"${title}" published on-chain ✓`);
      await loadResources();
      await refreshBalance?.();
      return true;
    } catch (err) {
      notify("error", err.reason ?? err.message);
      return false;
    }
  }, [contract, loadResources, refreshBalance]);

  // ── Purchase a resource ───────────────────────────────────────────────────
  const purchaseResource = useCallback(async (resource) => {
    if (!contract) return false;
    notify("pending", `Confirm purchase of "${resource.title}" in MetaMask…`);
    try {
      const txn = await contract.purchaseResource(resource.id, {
        value: resource.priceWei,  // send exact ETH price
      });
      notify("pending", "Transaction sent — waiting for block confirmation…");
      await txn.wait();
      notify("success", `"${resource.title}" added to your library ✓`);
      await loadResources();
      await refreshBalance?.();
      return true;
    } catch (err) {
      notify("error", err.reason ?? err.message);
      return false;
    }
  }, [contract, loadResources, refreshBalance]);

  // ── Deactivate a resource (lecturer only) ─────────────────────────────────
  const deactivateResource = useCallback(async (id) => {
    if (!contract) return false;
    notify("pending", "Confirm in MetaMask…");
    try {
      const txn = await contract.deactivateResource(id);
      await txn.wait();
      notify("success", "Resource deactivated.");
      await loadResources();
      return true;
    } catch (err) {
      notify("error", err.reason ?? err.message);
      return false;
    }
  }, [contract, loadResources]);

  return {
    resources, ownedIds, publishedIds,
    loading, tx, clearTx,
    loadResources, publishResource, purchaseResource, deactivateResource,
  };
}
