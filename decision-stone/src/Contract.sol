// SPDX-License-Identifier: MIT
pragma solidity ^0.8.17;

interface IArkadiaEdibles {
    function balanceOf(address account, uint256 id) external view returns (uint256);
    function burnBatch(
        address account,
        uint256[] calldata ids,
        uint256[] calldata amounts
    ) external;
}

contract RevealStoneChoice {
    bool private pathChosen; // tracks if a choice has been made

    IArkadiaEdibles public arkadiaEdibles;

    uint256 public constant REVEAL_STONE_ID = 4;
    uint256 public constant PURPLE_FREN_ID = 3;

    constructor(address _arkadiaEdibles) {
        arkadiaEdibles = IArkadiaEdibles(_arkadiaEdibles);
    }

    /**
     * @dev Ensures the caller owns at least one Reveal Stone before proceeding.
     */
    modifier onlyRevealStoneOwner() {
        require(
            arkadiaEdibles.balanceOf(msg.sender, REVEAL_STONE_ID) > 0,
            "You must own the Reveal Stone to choose a path"
        );
        _;
    }

    /**
     * @dev Ensures a path has not already been chosen.
     */
    modifier noPathChosen() {
        require(!pathChosen, "Path already chosen");
        _;
    }

    /**
     * @dev Choose the Casual Path.
     * Must own Reveal Stone and no path should be chosen yet.
     * No further action is taken here.
     */
    function chooseCasualPath() external onlyRevealStoneOwner noPathChosen {
        pathChosen = true;
        emit PathChosen("Casual");
    }

    /**
     * @dev Choose the Dark Path.
     * Must own Reveal Stone and no path chosen yet.
     * Checks if user owns a Purple Fren and then burns one.
     * Requires user to have approved this contract via setApprovalForAll on Arkadia:Edibles.
     */
    function chooseDarkPath() external onlyRevealStoneOwner noPathChosen {
        // Check if user owns at least one Purple Fren
        require(
            arkadiaEdibles.balanceOf(msg.sender, PURPLE_FREN_ID) > 0,
            "You do not own a Purple Fren"
        );

        // Burn one Purple Fren
        uint256[] memory ids = new uint256[](1);
        uint256[] memory amounts = new uint256[](1);
        ids[0] = PURPLE_FREN_ID;
        amounts[0] = 1;

        arkadiaEdibles.burnBatch(msg.sender, ids, amounts);

        pathChosen = true;
        emit PathChosen("Dark");
    }

    /**
     * @dev Returns true if a path has been chosen, false otherwise.
     */
    function hasChosenPath() external view returns (bool) {
        return pathChosen;
    }

    event PathChosen(string path);
}
