// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IArkadiansNFT {
    function balanceOf(address owner) external view returns (uint256);
}
 
contract ArkadiansCheckIn {
    mapping(address => bool) public hasCheckedIn;
    uint256 public totalCheckIns;

    IArkadiansNFT public arkadiansNFTContract;
    uint256 public participationFee = 0.99 ether; // Adjust if POL has different decimals

    event UserCheckedIn(address indexed user, bool isArkadianHolder);

    address public owner;
    bool public paused = false;

    constructor(address _arkadiansNFTContractAddress) {
        arkadiansNFTContract = IArkadiansNFT(_arkadiansNFTContractAddress);
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Caller is not the owner.");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Contract is paused.");
        _;
    }

    function pause() external onlyOwner {
        paused = true;
    }

    function checkIn() external payable whenNotPaused {
        require(!hasCheckedIn[msg.sender], "You have already checked in.");

        bool isArkadianHolder = arkadiansNFTContract.balanceOf(msg.sender) > 0;

        if (isArkadianHolder) {
            require(msg.value == 0, "No POL required for Arkadian holders.");
        } else {
            require(msg.value == participationFee, "Incorrect POL amount sent.");
        }

        hasCheckedIn[msg.sender] = true;
        totalCheckIns += 1;

        emit UserCheckedIn(msg.sender, isArkadianHolder);
    }

    function withdraw() external onlyOwner {
        payable(owner).transfer(address(this).balance);
    }
}
