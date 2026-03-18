// frontend/src/utils/contractConfig.js
// After running deploy.js this value is auto-updated.
// Or paste your deployed address manually here.

export const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export const CONTRACT_ABI = [
  // ── View ──────────────────────────────────────────────────────────────────
  "function owner() view returns (address)",
  "function COMMISSION_PERCENT() view returns (uint256)",
  "function resourceCount() view returns (uint256)",
  "function hasPurchased(address, uint256) view returns (bool)",
  "function getResource(uint256) view returns (tuple(uint256 id,string title,string description,string contentHash,uint256 price,address lecturer,bool isActive,uint256 totalSales))",
  "function getAllActiveIds() view returns (uint256[])",
  "function getOwnedIds(address) view returns (uint256[])",
  "function getPublishedIds(address) view returns (uint256[])",
  "function getContractBalance() view returns (uint256)",
  "function calculateSplit(uint256) pure returns (uint256, uint256)",

  // ── Write ─────────────────────────────────────────────────────────────────
  "function publishResource(string,string,string,uint256)",
  "function purchaseResource(uint256) payable",
  "function deactivateResource(uint256)",
  "function withdrawCommissions()",

  // ── Events ────────────────────────────────────────────────────────────────
  "event ResourcePublished(uint256 indexed id,string title,uint256 price,address indexed lecturer)",
  "event ResourcePurchased(uint256 indexed id,address indexed buyer,address indexed lecturer,uint256 paid,uint256 commission,uint256 earning)",
  "event ResourceDeactivated(uint256 indexed id)",
  "event CommissionWithdrawn(address owner,uint256 amount)",
];
