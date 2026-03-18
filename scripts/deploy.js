// scripts/deploy.js
const { ethers, network } = require("hardhat");
const fs = require("fs");
const path = require("path");

async function main() {
  console.log("\n🚀  EduChain Marketplace — Deploy\n");

  const [deployer] = await ethers.getSigners();
  console.log(`Network  : ${network.name}`);
  console.log(`Deployer : ${deployer.address}`);
  console.log(`Balance  : ${ethers.formatEther(await ethers.provider.getBalance(deployer.address))} ETH\n`);

  const Factory  = await ethers.getContractFactory("EduChainMarketplace");
  const contract = await Factory.deploy();
  await contract.waitForDeployment();

  const address = await contract.getAddress();
  console.log(`✅  Contract : ${address}`);
  console.log(`🔗  TX hash  : ${contract.deploymentTransaction().hash}`);
  console.log(`📊  Owner    : ${await contract.owner()}`);
  console.log(`💰  Commission: ${await contract.COMMISSION_PERCENT()}%`);

  // Auto-write address into frontend config
  const configPath = path.join(__dirname, "../frontend/src/utils/contractConfig.js");
  if (fs.existsSync(configPath)) {
    let c = fs.readFileSync(configPath, "utf8");
    c = c.replace(/CONTRACT_ADDRESS\s*=\s*"[^"]*"/, `CONTRACT_ADDRESS = "${address}"`);
    fs.writeFileSync(configPath, c);
    console.log("\n📝  Auto-updated contractConfig.js with new address");
  }

  fs.writeFileSync(
    path.join(__dirname, "../deployed.json"),
    JSON.stringify({ address, network: network.name, deployer: deployer.address, time: new Date().toISOString() }, null, 2)
  );
  console.log("📁  Saved deployed.json\n");
}

main().then(() => process.exit(0)).catch(e => { console.error(e); process.exit(1); });
