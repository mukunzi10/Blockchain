# ⛓️ EduChain Marketplace — Complete Web3 Project

Decentralised learning marketplace built with:
**Solidity · Hardhat · React 18 · Tailwind CSS · ethers.js v6 · MetaMask**

---

## 📁 Project Structure

```
educhain/
├── contracts/
│   └── EduChainMarketplace.sol        ← Smart contract (Q1 — 25 marks)
├── scripts/
│   └── deploy.js                      ← Deployment script (Q2 — 20 marks)
├── test/
│   └── marketplace.test.js            ← 29 automated tests (Q2 — 20 marks)
├── frontend/
│   ├── tailwind.config.js
│   ├── postcss.config.js
│   ├── package.json
│   └── src/
│       ├── index.js                   ← React entry point
│       ├── index.css                  ← Tailwind + fonts
│       ├── App.jsx                    ← Main app (Q3 — 20 marks)
│       ├── hooks/
│       │   ├── useWallet.js           ← MetaMask connection (6 steps)
│       │   └── useMarketplace.js      ← Contract calls
│       ├── components/
│       │   ├── Header.jsx
│       │   ├── ConnectPrompt.jsx
│       │   ├── StatsBar.jsx
│       │   ├── ResourceCard.jsx
│       │   ├── PublishForm.jsx
│       │   └── TxBanner.jsx
│       └── utils/
│           └── contractConfig.js      ← ABI + contract address
├── hardhat.config.js
├── package.json
└── .env.example
```

---

## 🚀 Setup & Run

### 1. Install dependencies
```bash
# Root (Hardhat)
npm install

# Frontend (React + Tailwind)
cd frontend && npm install
```

### 2. Start local blockchain
```bash
# Terminal 1 — keep this open
npx hardhat node
```

### 3. Deploy contract
```bash
# Terminal 2
npx hardhat run scripts/deploy.js --network localhost
# ✅ Auto-updates frontend/src/utils/contractConfig.js with address
```

### 4. Start frontend
```bash
cd frontend && npm start
# Opens http://localhost:3000
```

### 5. Configure MetaMask
| Field        | Value                    |
|---|---|
| Network name | Hardhat Local            |
| RPC URL      | http://127.0.0.1:8545    |
| Chain ID     | 31337                    |
| Currency     | ETH                      |

Import a test account: copy a private key from the `npx hardhat node` terminal output.

### 6. Run tests
```bash
npx hardhat test
# Expected: 29 passing
```

---

## 🔗 MetaMask Connection — How it works

The `useWallet.js` hook connects in 6 steps:

| Step | Code | What happens |
|---|---|---|
| 1 | `window.ethereum` check | Detects if MetaMask is installed |
| 2 | `eth_requestAccounts` | Opens MetaMask popup for user approval |
| 3 | `BrowserProvider` + `getSigner()` | Creates ethers.js read/write interface |
| 4 | `signer.getAddress()` | Gets the connected wallet address |
| 5 | `new ethers.Contract(...)` | Binds ABI to deployed contract |
| 6 | Event listeners | Reacts to account/network changes |

---

## 📊 Marks breakdown

| Question | Description | Marks |
|---|---|---|
| Q1 | Smart Contract | 25 |
| Q2 | Hardhat + Tests | 20 |
| Q3 | Frontend (React + MetaMask) | 20 |
| Q4 | Web3 Architecture Essay | 20 |
| Q5 | Transaction Calculation | 15 |
| **Total** | | **100** |
