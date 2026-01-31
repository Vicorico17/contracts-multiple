const { ThirdwebSDK } = require('@thirdweb-dev/sdk');
const { MerkleTree } = require('merkletreejs');
const { Mumbai } = require('@thirdweb-dev/chains');
const { ethers } = require('ethers');
const keccak256 = require('keccak256');

const sdk = new ThirdwebSDK(Mumbai);
const getProofUsingSdk = async () => {
  const contract = await sdk.getContract(
    '0x5D4B4577333E18C5111eFbe96204e8FCFB5d1C42'
  );
  const claimerProofs = await contract.erc1155.claimConditions.getClaimerProofs(
    '1',
    '0x68837f54e1Df02e2BE6430C3BD29e80ADa01DE21'
  );
  console.log(claimerProofs);
};
const getProof = (addresses) => {
  const members = addresses;

  let val =
    '115792089237316195423570985008687907853269984665640564039457584007913129639935';
  let price = '0';
  let currency = '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';

  const hashedLeafs = members.map((l) =>
    ethers.utils.solidityKeccak256(
      ['address', 'uint256', 'uint256', 'address'],
      [l, val, price, currency]
    )
  );

  const tree = new MerkleTree(hashedLeafs, keccak256, {
    sort: true,
    sortLeaves: true,
    sortPairs: true,
  });
  const expectedProof = tree.getHexProof(
    ethers.utils.solidityKeccak256(
      ['address', 'uint256', 'uint256', 'address'],
      [members[0], val, price, currency]
    )
  );
  return expectedProof;
};
module.exports = {
  getProofUsingSdk,
  getProof,
};
