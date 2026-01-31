// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

/// @notice Minimal interface to interact with an ERC721 token.
interface IERC721 {
    function ownerOf(uint256 tokenId) external view returns (address);
    function safeTransferFrom(address from, address to, uint256 tokenId) external;
}

/// @notice Minimal Ownable implementation.
abstract contract Context {
    function _msgSender() internal view virtual returns (address) {
        return msg.sender;
    }
}

contract Ownable is Context {
    address private _owner;
    
    event OwnershipTransferred(address indexed previousOwner, address indexed newOwner);
    
    constructor() {
        _transferOwnership(_msgSender());
    }
    
    function owner() public view virtual returns (address) {
        return _owner;
    }
    
    modifier onlyOwner() {
        require(owner() == _msgSender(), "Ownable: caller is not the owner");
        _;
    }
    
    function transferOwnership(address newOwner) public virtual onlyOwner {
        require(newOwner != address(0), "Ownable: new owner is the zero address");
        _transferOwnership(newOwner);
    }
    
    function _transferOwnership(address newOwner) internal virtual {
        address oldOwner = _owner;
        _owner = newOwner;
        emit OwnershipTransferred(oldOwner, newOwner);
    }
}

/// @title NFTPathChooser
/// @notice This contract allows one user to choose a single path for the entire contract.
///         - For the Casual Path: the caller must own the Reveal Stone NFT (which is not transferred).
///         - For the Dark Path: the caller must own both the Reveal Stone and Purple Fren NFTs,
///           and the Purple Fren NFT is burned by sending it to a dead address.
///         The chosen path is recorded globally and can be read as "false", "casual", or "dark".
contract NFTPathChooser is Ownable {
    // Required token ids (can be updated by the owner)
    uint256 public revealStoneId = 4;
    uint256 public purpleFrenId = 0; // Default value; can be updated by the owner

    // Arkadia Edibles NFT contract address
    IERC721 public arkadiaEdibles = IERC721(0x0783a2b6B86D564956c1187C3Ff249522cd47404);
    
    // Dead address to which the Purple Fren NFT is sent (burned)
    address public constant DEAD_ADDRESS = 0x000000000000000000000000000000000000dEaD;
    
    // Enum to represent a chosen path
    enum Path { None, Casual, Dark }
    
    // Global chosen path for the contract
    Path public chosenPath;
    
    // Address that made the choice
    address public pathChooser;

    event PathChosen(address indexed chooser, string path);
    event RevealStoneIdUpdated(uint256 newRevealStoneId);
    event PurpleFrenIdUpdated(uint256 newPurpleFrenId);

    /**
     * @notice Choose the Casual Path.
     * @dev Caller must own the Reveal Stone NFT.
     *      The NFT is only checked and remains with the caller.
     *      This can be done only once for the entire contract.
     */
    function chooseCasualPath() external {
        require(chosenPath == Path.None, "Path already chosen");
        require(
            arkadiaEdibles.ownerOf(revealStoneId) == msg.sender,
            "Caller does not own the required Reveal Stone NFT"
        );
        
        chosenPath = Path.Casual;
        pathChooser = msg.sender;
        emit PathChosen(msg.sender, "casual");
    }

    /**
     * @notice Choose the Dark Path.
     * @dev Caller must own both the Reveal Stone and Purple Fren NFTs.
     *      The Purple Fren NFT is burned by transferring it to the dead address;
     *      the Reveal Stone remains with the caller.
     *      This can be done only once for the entire contract.
     */
    function chooseDarkPath() external {
        require(chosenPath == Path.None, "Path already chosen");
        require(
            arkadiaEdibles.ownerOf(revealStoneId) == msg.sender,
            "Caller does not own the required Reveal Stone NFT"
        );
        require(
            arkadiaEdibles.ownerOf(purpleFrenId) == msg.sender,
            "Caller does not own the required Purple Fren NFT"
        );
        
        // Burn the Purple Fren by transferring it to the dead address
        arkadiaEdibles.safeTransferFrom(msg.sender, DEAD_ADDRESS, purpleFrenId);
        
        chosenPath = Path.Dark;
        pathChooser = msg.sender;
        emit PathChosen(msg.sender, "dark");
    }

    /**
     * @notice Returns the chosen path for the contract as a string.
     * @return A string: "false" if no path has been chosen, "casual" or "dark" accordingly.
     */
    function getChosenPath() external view returns (string memory) {
        if(chosenPath == Path.None) {
            return "false";
        } else if(chosenPath == Path.Casual) {
            return "casual";
        } else if(chosenPath == Path.Dark) {
            return "dark";
        }
        return "false";
    }

    /**
     * @notice Allows the owner to update the Reveal Stone token id.
     * @param _newId The new token id for the Reveal Stone NFT.
     */
    function updateRevealStoneId(uint256 _newId) external onlyOwner {
        revealStoneId = _newId;
        emit RevealStoneIdUpdated(_newId);
    }

    /**
     * @notice Allows the owner to update the Purple Fren token id.
     * @param _newId The new token id for the Purple Fren NFT.
     */
    function updatePurpleFrenId(uint256 _newId) external onlyOwner {
        purpleFrenId = _newId;
        emit PurpleFrenIdUpdated(_newId);
    }
}
