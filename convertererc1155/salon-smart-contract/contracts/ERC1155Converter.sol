// SPDX-License-Identifier: UNLICENSED
pragma solidity ^0.8.9;
import '@openzeppelin/contracts/access/Ownable.sol';
import './Interface/IERC1155.sol';

/**
 * @title ERC1155Converter
 * @dev A contract that allows users to swap an ERC1155 token for another ERC1155 token.
 */
contract ERC1155Converter is Ownable {
  address public token;
  IERC1155 public erc1155Contract;
  uint256 public minimumTokenBalanceToBurn = 9000;
  uint256 public wigNftToMint = 1;
  bytes32 public merkleProof;
  uint256 public quantityLimitPerWallet;
  uint256 public pricePerToken;
  address public currency;
  uint256 public hairTokenId;
  uint256 public wigTokenId;

  event TokenUpdated(address _token);
  event QuantityPerWalletUpdated(uint256 _quantityLimitPerWallet);
  event PricePerTokenUpdated(uint256 _pricePerToken);
  event PurchaseCurrencyUpdated(address _currency);
  event HairTokenIdUpdated(uint256 _hairTokenId);
  event WigTokenIdUpdated(uint256 _wigTokenId);
  event MinimumTokenBalanceToBurnUpdated(uint256 _minimumTokenBalanceToBurn);
  event WigNFTMintedSuccessfully(
    address _address,
    address _currency,
    uint256 _wigTokenId,
    uint256 _pricePerToken
  );
  event WigNftToMintUpdated(uint256 _wigNftToMint);

  /**
   * @dev Initializes the contract with the specified parameters.
   * @param _token The address of the ERC1155 token being used for swapping NFT Tokens.
   * @param _merkleProof The merkle proof used for verification during token minting.
   * @param _quantityLimitPerWallet The maximum quantity of the new token that can be minted per wallet.
   * @param _pricePerToken The price per token for the new ERC1155 token.
   * @param _currency The address of the currency used for the purchase.
   * @param _hairTokenId The token ID of the ERC1155 token being burned.
   * @param _wigTokenId The token ID of the new ERC1155 token (Wig NFT).
   */
  constructor(
    address _token,
    bytes32 _merkleProof,
    uint256 _quantityLimitPerWallet,
    uint256 _pricePerToken,
    address _currency,
    uint256 _hairTokenId,
    uint256 _wigTokenId
  ) {
    token = _token;
    erc1155Contract = IERC1155(_token);
    merkleProof = _merkleProof;
    quantityLimitPerWallet = _quantityLimitPerWallet;
    pricePerToken = _pricePerToken;
    currency = _currency;
    hairTokenId = _hairTokenId;
    wigTokenId = _wigTokenId;
  }

  /**
   * @dev Performs the token swap for the caller.
   * The caller must have a token balance greater than or equal to minimumTokenBalanceToBurn.
   * The function burns the specified amount of the old token and mints the specified quantity of the new token for the caller.
   */

  function swapTokens() external {
    require(
      minimumTokenBalanceToBurn <=
        erc1155Contract.balanceOf(msg.sender, hairTokenId),
      "Address Doesn't have reuired balance"
    );
    uint256[] memory ids = new uint256[](1);
    uint256[] memory amounts = new uint256[](1);
    bytes32[] memory proof = new bytes32[](1);
    AllowlistProof[] memory allowlistProof = new AllowlistProof[](1);
    if (
      merkleProof !=
      0x0000000000000000000000000000000000000000000000000000000000000000
    ) {
      proof[0] = merkleProof;
      allowlistProof[0].proof = proof;
    }
    allowlistProof[0].quantityLimitPerWallet = quantityLimitPerWallet;
    allowlistProof[0].pricePerToken = pricePerToken;
    allowlistProof[0].currency = currency;
    ids[0] = hairTokenId;
    amounts[0] = minimumTokenBalanceToBurn;
    erc1155Contract.burnBatch(msg.sender, ids, amounts);

    erc1155Contract.claim(
      msg.sender,
      wigTokenId,
      wigNftToMint,
      currency,
      pricePerToken,
      allowlistProof[0],
      '0x'
    );
    emit WigNFTMintedSuccessfully(
      msg.sender,
      currency,
      wigTokenId,
      pricePerToken
    );
  }

  /**
   * @dev Updates the address of the ERC1155 token being used for swapping NFT Tokens.
   * Only the contract owner can call this function.
   * @param _token The address of the new ERC1155 token.
   */

  function updateToken(address _token) external onlyOwner {
    token = _token;
    emit TokenUpdated(_token);
  }

  /**
   * @dev Updates the merkle proof used for verification during token minting.
   * Only the contract owner can call this function.
   * @param _merkleProof The new merkle proof.
   */
  function updateMerkleProof(bytes32 _merkleProof) external onlyOwner {
    merkleProof = _merkleProof;
  }

  /**
   * @dev Updates the maximum quantity of the new token that can be minted per wallet.
   * Only the contract owner can call this function.
   * @param _quantityLimitPerWallet The new quantity limit per wallet.
   */
  function updateQuantityPerWallet(
    uint256 _quantityLimitPerWallet
  ) external onlyOwner {
    quantityLimitPerWallet = _quantityLimitPerWallet;
    emit QuantityPerWalletUpdated(_quantityLimitPerWallet);
  }

  /**
   * @dev Updates the price per token for the new ERC1155 token.
   * Only the contract owner can call this function.
   * @param _pricePerToken The new price per token.
   */
  function updatePricePerToken(uint256 _pricePerToken) external onlyOwner {
    pricePerToken = _pricePerToken;
    emit PricePerTokenUpdated(_pricePerToken);
  }

  /**
   * @dev Updates the address of the currency used for the purchase.
   * Only the contract owner can call this function.
   * @param _currency The address of the new currency.
   */
  function updatePurchaseCurrency(address _currency) external onlyOwner {
    currency = _currency;
    emit PurchaseCurrencyUpdated(_currency);
  }

  /**
   * @dev Updates the token ID of the ERC1155 token being burned.
   * Only the contract owner can call this function.
   * @param _hairTokenId The new token ID of the ERC1155 token being burned.
   */
  function updateHairTokenId(uint256 _hairTokenId) external onlyOwner {
    hairTokenId = _hairTokenId;
    emit HairTokenIdUpdated(_hairTokenId);
  }

  /**
   * @dev Updates the token ID of the new ERC1155 token (Wig NFT).
   * Only the contract owner can call this function.
   * @param _wigTokenId The new token ID of the new ERC1155 token (Wig NFT).
   */
  function updateWigTokenId(uint256 _wigTokenId) external onlyOwner {
    wigTokenId = _wigTokenId;
    emit WigTokenIdUpdated(_wigTokenId);
  }

  /**
   * @dev Updates the minimum token balance required to burn for the token swap.
   * Only the contract owner can call this function.
   * @param _minimumTokenBalanceToBurn The new minimum token balance required to burn.
   */
  function updateMinimumTokenBalanceToBurn(
    uint256 _minimumTokenBalanceToBurn
  ) external onlyOwner {
    minimumTokenBalanceToBurn = _minimumTokenBalanceToBurn;
    emit MinimumTokenBalanceToBurnUpdated(_minimumTokenBalanceToBurn);
  }

  /**
   * @dev Updates the quantity of the new ERC1155 token (Wig NFT) to mint per swap.
   * Only the contract owner can call this function.
   * @param _wigNftToMint The new quantity of the new ERC1155 token (Wig NFT) to mint per swap.
   */
  function updateWigNFTToMint(uint256 _wigNftToMint) external onlyOwner {
    wigNftToMint = _wigNftToMint;
    emit WigNftToMintUpdated(_wigNftToMint);
  }
}
