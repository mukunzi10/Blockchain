// test/marketplace.test.js
const { expect }      = require("chai");
const { ethers }      = require("hardhat");
const { loadFixture } = require("@nomicfoundation/hardhat-toolbox/network-helpers");

const PRICE = ethers.parseEther("0.1");

async function deploy() {
  const [owner, lecturer, student, student2] = await ethers.getSigners();
  const marketplace = await (await ethers.getContractFactory("EduChainMarketplace")).deploy();
  return { marketplace, owner, lecturer, student, student2 };
}

async function deployWithResource() {
  const base = await loadFixture(deploy);
  await base.marketplace.connect(base.lecturer)
    .publishResource("DeFi Mastery", "Learn DeFi", "QmDeFi123", PRICE);
  return base;
}

describe("EduChainMarketplace", function () {

  describe("Deployment", function () {
    it("sets deployer as owner",       async function () { const {marketplace,owner}    = await loadFixture(deploy); expect(await marketplace.owner()).to.equal(owner.address); });
    it("commission is 5%",             async function () { const {marketplace}          = await loadFixture(deploy); expect(await marketplace.COMMISSION_PERCENT()).to.equal(5n); });
    it("resourceCount starts at 0",    async function () { const {marketplace}          = await loadFixture(deploy); expect(await marketplace.resourceCount()).to.equal(0n); });
    it("contract balance starts at 0", async function () { const {marketplace}          = await loadFixture(deploy); expect(await marketplace.getContractBalance()).to.equal(0n); });
  });

  describe("Publishing (Task 5a)", function () {

    it("lecturer publishes successfully", async function () {
      const { marketplace, lecturer } = await loadFixture(deploy);
      await marketplace.connect(lecturer).publishResource("Solidity 101","Desc","QmX", PRICE);
      expect(await marketplace.resourceCount()).to.equal(1n);
    });

    it("emits ResourcePublished event", async function () {
      const { marketplace, lecturer } = await loadFixture(deploy);
      await expect(marketplace.connect(lecturer).publishResource("S101","Desc","QmX",PRICE))
        .to.emit(marketplace, "ResourcePublished")
        .withArgs(1n, "S101", PRICE, lecturer.address);
    });

    it("stores all fields correctly", async function () {
      const { marketplace, lecturer } = await loadFixture(deploy);
      await marketplace.connect(lecturer).publishResource("Web3","Intro","QmZ", PRICE);
      const r = await marketplace.getResource(1);
      expect(r.title).to.equal("Web3");
      expect(r.price).to.equal(PRICE);
      expect(r.lecturer).to.equal(lecturer.address);
      expect(r.isActive).to.equal(true);
      expect(r.totalSales).to.equal(0n);
    });

    it("resourceCount increments per publish", async function () {
      const { marketplace, lecturer } = await loadFixture(deploy);
      for (let i = 1; i <= 3; i++)
        await marketplace.connect(lecturer).publishResource(`C${i}`,"d",`Qm${i}`,PRICE);
      expect(await marketplace.resourceCount()).to.equal(3n);
    });

    it("reverts — empty title",    async function () { const {marketplace,lecturer} = await loadFixture(deploy); await expect(marketplace.connect(lecturer).publishResource("","d","Qm",PRICE)).to.be.revertedWith("EduChain: empty title"); });
    it("reverts — empty hash",     async function () { const {marketplace,lecturer} = await loadFixture(deploy); await expect(marketplace.connect(lecturer).publishResource("T","d","",PRICE)).to.be.revertedWith("EduChain: empty hash"); });
    it("reverts — zero price",     async function () { const {marketplace,lecturer} = await loadFixture(deploy); await expect(marketplace.connect(lecturer).publishResource("T","d","Qm",0n)).to.be.revertedWith("EduChain: price zero"); });

    it("getAllActiveIds returns correct IDs", async function () {
      const { marketplace, lecturer } = await loadFixture(deploy);
      await marketplace.connect(lecturer).publishResource("A","d","QmA",PRICE);
      await marketplace.connect(lecturer).publishResource("B","d","QmB",PRICE);
      const ids = await marketplace.getAllActiveIds();
      expect(ids.length).to.equal(2);
    });
  });

  describe("Purchasing (Task 5b)", function () {

    it("student purchases successfully", async function () {
      const { marketplace, student } = await deployWithResource();
      await marketplace.connect(student).purchaseResource(1, { value: PRICE });
      expect(await marketplace.hasPurchased(student.address, 1)).to.be.true;
    });

    it("emits ResourcePurchased event", async function () {
      const { marketplace, student } = await deployWithResource();
      await expect(marketplace.connect(student).purchaseResource(1, { value: PRICE }))
        .to.emit(marketplace, "ResourcePurchased");
    });

    it("5% stays in contract, 95% goes to lecturer", async function () {
      const { marketplace, lecturer, student } = await deployWithResource();
      const before = await ethers.provider.getBalance(lecturer.address);
      await marketplace.connect(student).purchaseResource(1, { value: PRICE });
      const after = await ethers.provider.getBalance(lecturer.address);
      expect(after - before).to.equal((PRICE * 95n) / 100n);
      expect(await marketplace.getContractBalance()).to.equal((PRICE * 5n) / 100n);
    });

    it("records resource in ownedResources", async function () {
      const { marketplace, student } = await deployWithResource();
      await marketplace.connect(student).purchaseResource(1, { value: PRICE });
      const owned = await marketplace.getOwnedIds(student.address);
      expect(owned[0]).to.equal(1n);
    });

    it("totalSales increments", async function () {
      const { marketplace, student, student2 } = await deployWithResource();
      await marketplace.connect(student).purchaseResource(1,  { value: PRICE });
      await marketplace.connect(student2).purchaseResource(1, { value: PRICE });
      expect((await marketplace.getResource(1)).totalSales).to.equal(2n);
    });

    it("reverts — wrong ETH amount",    async function () { const {marketplace,student} = await deployWithResource(); await expect(marketplace.connect(student).purchaseResource(1,{value:ethers.parseEther("0.05")})).to.be.revertedWith("EduChain: wrong amount"); });
    it("reverts — duplicate purchase",  async function () { const {marketplace,student} = await deployWithResource(); await marketplace.connect(student).purchaseResource(1,{value:PRICE}); await expect(marketplace.connect(student).purchaseResource(1,{value:PRICE})).to.be.revertedWith("EduChain: already owned"); });
    it("reverts — lecturer buys own",   async function () { const {marketplace,lecturer} = await deployWithResource(); await expect(marketplace.connect(lecturer).purchaseResource(1,{value:PRICE})).to.be.revertedWith("EduChain: own resource"); });
    it("reverts — resource not found",  async function () { const {marketplace,student}  = await deployWithResource(); await expect(marketplace.connect(student).purchaseResource(99,{value:PRICE})).to.be.revertedWith("EduChain: not found"); });
  });

  describe("Deactivation", function () {
    it("lecturer deactivates own resource",      async function () { const {marketplace,lecturer} = await deployWithResource(); await marketplace.connect(lecturer).deactivateResource(1); expect((await marketplace.getResource(1)).isActive).to.be.false; });
    it("inactive resource cannot be purchased",  async function () { const {marketplace,lecturer,student} = await deployWithResource(); await marketplace.connect(lecturer).deactivateResource(1); await expect(marketplace.connect(student).purchaseResource(1,{value:PRICE})).to.be.revertedWith("EduChain: inactive"); });
    it("reverts — non-lecturer deactivates",     async function () { const {marketplace,student} = await deployWithResource(); await expect(marketplace.connect(student).deactivateResource(1)).to.be.revertedWith("EduChain: not lecturer"); });
  });

  describe("Commission withdrawal", function () {
    it("owner withdraws correctly", async function () {
      const {marketplace,owner,lecturer,student} = await deployWithResource();
      await marketplace.connect(student).purchaseResource(1,{value:PRICE});
      const before  = await ethers.provider.getBalance(owner.address);
      const tx      = await marketplace.connect(owner).withdrawCommissions();
      const receipt = await tx.wait();
      const gas     = receipt.gasUsed * receipt.gasPrice;
      const after   = await ethers.provider.getBalance(owner.address);
      expect(after - before + gas).to.equal((PRICE * 5n) / 100n);
    });
    it("balance is zero after withdrawal",  async function () { const {marketplace,owner,lecturer,student} = await deployWithResource(); await marketplace.connect(student).purchaseResource(1,{value:PRICE}); await marketplace.connect(owner).withdrawCommissions(); expect(await marketplace.getContractBalance()).to.equal(0n); });
    it("reverts — non-owner withdraws",     async function () { const {marketplace,student} = await loadFixture(deploy); await expect(marketplace.connect(student).withdrawCommissions()).to.be.revertedWith("EduChain: not owner"); });
    it("reverts — zero balance",            async function () { const {marketplace,owner}   = await loadFixture(deploy); await expect(marketplace.connect(owner).withdrawCommissions()).to.be.revertedWith("EduChain: nothing to withdraw"); });
  });

});
