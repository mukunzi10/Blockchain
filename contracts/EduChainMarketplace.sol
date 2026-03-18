// SPDX-License-Identifier: MIT
pragma solidity ^0.8.24;

/**
 * @title  EduChainMarketplace
 * @notice Decentralised learning marketplace.
 *         Lecturers publish resources; students purchase with ETH.
 *         Platform takes 5% commission, 95% goes to lecturer.
 */
contract EduChainMarketplace {

    uint256 public constant COMMISSION_PERCENT = 5;
    uint256 public constant COMMISSION_BASE    = 100;

    struct Resource {
        uint256         id;
        string          title;
        string          description;
        string          contentHash;
        uint256         price;
        address payable lecturer;
        bool            isActive;
        uint256         totalSales;
    }

    address public owner;
    uint256 public resourceCount;

    mapping(uint256 => Resource)                     public  resources;
    mapping(address => uint256[])                    private ownedResources;
    mapping(address => mapping(uint256 => bool))     public  hasPurchased;
    mapping(address => uint256[])                    private publishedResources;

    event ResourcePublished(uint256 indexed id, string title, uint256 price, address indexed lecturer);
    event ResourcePurchased(uint256 indexed id, address indexed buyer, address indexed lecturer, uint256 paid, uint256 commission, uint256 earning);
    event ResourceDeactivated(uint256 indexed id);
    event CommissionWithdrawn(address owner, uint256 amount);

    modifier onlyOwner()       { require(msg.sender == owner,                    "EduChain: not owner");         _; }
    modifier exists(uint256 i) { require(i > 0 && i <= resourceCount,            "EduChain: not found");         _; }
    modifier active(uint256 i) { require(resources[i].isActive,                  "EduChain: inactive");          _; }

    constructor() { owner = msg.sender; }

    function publishResource(
        string calldata _title,
        string calldata _desc,
        string calldata _hash,
        uint256 _price
    ) external {
        require(bytes(_title).length > 0, "EduChain: empty title");
        require(bytes(_hash).length  > 0, "EduChain: empty hash");
        require(_price               > 0, "EduChain: price zero");

        unchecked { resourceCount++; }
        resources[resourceCount] = Resource(resourceCount, _title, _desc, _hash, _price, payable(msg.sender), true, 0);
        publishedResources[msg.sender].push(resourceCount);
        emit ResourcePublished(resourceCount, _title, _price, msg.sender);
    }

    function purchaseResource(uint256 _id) external payable exists(_id) active(_id) {
        Resource storage r = resources[_id];
        require(msg.value == r.price,             "EduChain: wrong amount");
        require(!hasPurchased[msg.sender][_id],   "EduChain: already owned");
        require(msg.sender != r.lecturer,         "EduChain: own resource");

        uint256 commission = (msg.value * COMMISSION_PERCENT) / COMMISSION_BASE;
        uint256 earning    = msg.value - commission;

        hasPurchased[msg.sender][_id] = true;
        ownedResources[msg.sender].push(_id);
        r.totalSales++;

        r.lecturer.transfer(earning);
        emit ResourcePurchased(_id, msg.sender, r.lecturer, msg.value, commission, earning);
    }

    function deactivateResource(uint256 _id) external exists(_id) {
        require(msg.sender == resources[_id].lecturer, "EduChain: not lecturer");
        resources[_id].isActive = false;
        emit ResourceDeactivated(_id);
    }

    function withdrawCommissions() external onlyOwner {
        uint256 bal = address(this).balance;
        require(bal > 0, "EduChain: nothing to withdraw");
        payable(owner).transfer(bal);
        emit CommissionWithdrawn(owner, bal);
    }

    function getResource(uint256 _id) external view exists(_id) returns (Resource memory) { return resources[_id]; }

    function getAllActiveIds() external view returns (uint256[] memory) {
        uint256 n; for (uint256 i = 1; i <= resourceCount; i++) if (resources[i].isActive) n++;
        uint256[] memory ids = new uint256[](n); uint256 idx;
        for (uint256 i = 1; i <= resourceCount; i++) if (resources[i].isActive) ids[idx++] = i;
        return ids;
    }

    function getOwnedIds(address b)     external view returns (uint256[] memory) { return ownedResources[b]; }
    function getPublishedIds(address l) external view returns (uint256[] memory) { return publishedResources[l]; }
    function getContractBalance()       external view returns (uint256)           { return address(this).balance; }
    function calculateSplit(uint256 p)  external pure returns (uint256 c, uint256 e) {
        c = (p * COMMISSION_PERCENT) / COMMISSION_BASE; e = p - c;
    }
}
