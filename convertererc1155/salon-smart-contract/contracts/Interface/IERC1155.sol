// SPDX-License-Identifier: MIT
pragma solidity ^0.8.9;
struct AllowlistProof {
  bytes32[] proof;
  uint256 quantityLimitPerWallet;
  uint256 pricePerToken;
  address currency;
}

interface IERC1155 {
  function balanceOf(
    address account,
    uint256 id
  ) external view returns (uint256);

  function burnBatch(
    address account,
    uint256[] memory ids,
    uint256[] memory values
  ) external;

  function claim(
    address _receiver,
    uint256 _tokenId,
    uint256 _quantity,
    address _currency,
    uint256 _pricePerToken,
    AllowlistProof calldata _allowlistProof,
    bytes memory _data
  ) external;
}
