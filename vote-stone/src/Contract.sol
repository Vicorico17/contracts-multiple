// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

contract ArkadiansVoting {
    // Total votes for each choice
    uint256 private totalVotesChoice1;
    uint256 private totalVotesChoice2;

    // Mapping to track if a user has voted
    mapping(address => bool) public hasVoted;

    // Total number of unique voters
    uint256 private totalVoters;

    // Owner of the contract
    address public owner;

    // Voting status
    bool public paused = false;

    // Events
    event UserVoted(address indexed user, uint256 choice);
    event VotingPaused();
    event VotingResumed();

    // Modifiers
    modifier onlyOwner() {
        require(msg.sender == owner, "Caller is not the owner.");
        _;
    }

    modifier whenNotPaused() {
        require(!paused, "Voting is paused.");
        _;
    }

    // Constructor
    constructor() {
        owner = msg.sender;
    }

    // Function to cast a vote for Choice 1
    function vote1() external whenNotPaused {
        require(!hasVoted[msg.sender], "You have already voted.");

        // Record the user's vote
        hasVoted[msg.sender] = true;

        // Increment the total votes for Choice 1
        totalVotesChoice1 += 1;

        // Increment the total number of voters
        totalVoters += 1;

        // Emit the event
        emit UserVoted(msg.sender, 1);
    }

    // Function to cast a vote for Choice 2
    function vote2() external whenNotPaused {
        require(!hasVoted[msg.sender], "You have already voted.");

        // Record the user's vote
        hasVoted[msg.sender] = true;

        // Increment the total votes for Choice 2
        totalVotesChoice2 += 1;

        // Increment the total number of voters
        totalVoters += 1;

        // Emit the event
        emit UserVoted(msg.sender, 2);
    }

    // Function to check if the caller has voted
    function hasUserVoted() external view returns (bool) {
        return hasVoted[msg.sender];
    }

    // Function to pause the voting
    function pauseVoting() external onlyOwner {
        paused = true;
        emit VotingPaused();
    }

    // Function to resume the voting
    function resumeVoting() external onlyOwner {
        paused = false;
        emit VotingResumed();
    }

    function getTotalVotesChoice1() external view returns (uint256) {
        return totalVotesChoice1;
    }

    function getTotalVotesChoice2() external view returns (uint256) {
        return totalVotesChoice2;
    }

    function getTotalVoters() external view returns (uint256) {
        return totalVoters;
    }
}
