// frontend/src/hooks/useWallet.js
// ─────────────────────────────────────────────────────────────────────────────
//  MetaMask connection hook
//
//  What this hook does, step by step:
//  1. Detects whether MetaMask (window.ethereum) is installed
//  2. Calls eth_requestAccounts  →  triggers MetaMask popup
//  3. Creates ethers BrowserProvider + Signer
//  4. Reads wallet address, ETH balance, and current network
//  5. Builds a live contract instance ready to call functions
//  6. Listens for account or network changes and reacts automatically
// ─────────────────────────────────────────────────────────────────────────────

import { useState, useCallback, useEffect } from "react";
import { ethers }                           from "ethers";
import { CONTRACT_ADDRESS, CONTRACT_ABI }   from "../utils/contractConfig";

// ── Initial state shape ───────────────────────────────────────────────────────
const INITIAL = {
  account:  null,     // connected wallet address  e.g. "0xf39F..."
  balance:  "0",      // ETH balance as formatted string e.g. "9.9932"
  network:  null,     // ethers Network object  { name, chainId }
  signer:   null,     // ethers Signer  — needed to send transactions
  contract: null,     // ethers Contract instance  — call .publishResource() etc
  error:    null,     // string | null
  loading:  false,    // true while connecting
};

export function useWallet() {
  const [state, setState] = useState(INITIAL);

  // ── Helper: merge partial updates ──────────────────────────────────────────
  const set = (patch) => setState((prev) => ({ ...prev, ...patch }));

  // ── connectWallet ───────────────────────────────────────────────────────────
  // Called when the user clicks "Connect MetaMask"
  const connectWallet = useCallback(async () => {
    set({ loading: true, error: null });

    try {
      // ── STEP 1: Check MetaMask is installed ──────────────────────────────
      if (!window.ethereum) {
        throw new Error(
          "MetaMask is not installed. Please visit metamask.io and install it."
        );
      }

      // ── STEP 2: Request account access ───────────────────────────────────
      // This opens the MetaMask popup. The user must click "Connect".
      // Returns an array of lowercase hex addresses the user approved.
      await window.ethereum.request({ method: "eth_requestAccounts" });

      // ── STEP 3: Build ethers provider and signer ─────────────────────────
      // BrowserProvider wraps window.ethereum so ethers.js can talk to it.
      const provider = new ethers.BrowserProvider(window.ethereum);

      // getSigner() returns the active MetaMask account as a Signer.
      // A Signer can READ and WRITE (send transactions + sign messages).
      const signer = await provider.getSigner();

      // ── STEP 4: Read wallet info ──────────────────────────────────────────
      const account = await signer.getAddress();                // "0xf39F..."
      const rawBal  = await provider.getBalance(account);       // BigInt wei
      const balance = parseFloat(ethers.formatEther(rawBal))    // "9.9932"
                        .toFixed(4);
      const network = await provider.getNetwork();              // { name, chainId }

      // ── STEP 5: Create contract instance ─────────────────────────────────
      // This binds the ABI to the deployed address.
      // Passing `signer` means write calls automatically use this wallet.
      const contract = new ethers.Contract(
        CONTRACT_ADDRESS,
        CONTRACT_ABI,
        signer
      );

      set({ account, balance, network, signer, contract, loading: false });

    } catch (err) {
      // User rejected the popup, or MetaMask not installed, or wrong network
      const msg = err?.code === 4001
        ? "Connection rejected. Please approve in MetaMask."
        : (err.message || "Failed to connect wallet.");
      set({ error: msg, loading: false });
    }
  }, []);

  // ── disconnectWallet ────────────────────────────────────────────────────────
  const disconnectWallet = useCallback(() => {
    setState(INITIAL);
  }, []);

  // ── refreshBalance ──────────────────────────────────────────────────────────
  // Call this after a purchase/publish to update the displayed ETH balance
  const refreshBalance = useCallback(async () => {
    if (!state.account || !window.ethereum) return;
    try {
      const provider = new ethers.BrowserProvider(window.ethereum);
      const rawBal   = await provider.getBalance(state.account);
      set({ balance: parseFloat(ethers.formatEther(rawBal)).toFixed(4) });
    } catch (_) {}
  }, [state.account]);

  // ── STEP 6: Listen for MetaMask events ─────────────────────────────────────
  useEffect(() => {
    if (!window.ethereum) return;

    // User switches account inside MetaMask
    const onAccounts = (accounts) => {
      if (accounts.length === 0) {
        // User disconnected all accounts
        disconnectWallet();
      } else {
        // Reconnect with the new active account
        connectWallet();
      }
    };

    // User switches network (e.g. Mainnet → Sepolia → Localhost)
    const onChain = () => {
      // Safest approach: reload the page so provider/contract reset cleanly
      window.location.reload();
    };

    window.ethereum.on("accountsChanged", onAccounts);
    window.ethereum.on("chainChanged",    onChain);

    // Cleanup listeners when component unmounts
    return () => {
      window.ethereum.removeListener("accountsChanged", onAccounts);
      window.ethereum.removeListener("chainChanged",    onChain);
    };
  }, [connectWallet, disconnectWallet]);

  // ── Expose ──────────────────────────────────────────────────────────────────
  return {
    ...state,
    connectWallet,
    disconnectWallet,
    refreshBalance,
    isConnected:    !!state.account,
    isMetaMask:     typeof window !== "undefined" && !!window.ethereum,
    shortAddress:   state.account
                      ? `${state.account.slice(0, 6)}…${state.account.slice(-4)}`
                      : null,
  };
}
