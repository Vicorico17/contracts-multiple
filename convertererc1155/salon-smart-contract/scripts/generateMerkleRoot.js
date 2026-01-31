const { MerkleTree } = require('merkletreejs');
const { ethers } = require('ethers');
const keccak256 = require('keccak256');

const generateRoot = (addresses) => {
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
  const root = ethers.utils.defaultAbiCoder.encode(
    ['bytes32'],
    [tree.getHexRoot()]
  );
  return root;
};
// generateRoot();
module.exports = {
  generateRoot,
};
