// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require('hardhat');

// function sleep(ms) {
//   return new Promise((resolve) => {
//     setTimeout(resolve, ms);
//   });
// }

async function main() {
  const nftContractAddress = '0x179D19089f660Ca97d931C1FCbE0649C1AeDc480';
  const ERC1155Converter = await hre.ethers.getContractFactory(
    'ERC1155Converter'
  );
  const ConveterContractInstance = await ERC1155Converter.deploy(
    nftContractAddress,
    '0x0000000000000000000000000000000000000000000000000000000000000000',
    '115792089237316195423570985008687907853269984665640564039457584007913129639935',
    0,
    '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    1,
    2
  );

  console.log(
    'ERC1155Converter Instance address ',
    ConveterContractInstance.address
  );

  await ConveterContractInstance.deployTransaction.wait(3);

  await hre.run('verify:verify', {
    contract: 'contracts/ERC1155Converter.sol:ERC1155Converter',
    address: ConveterContractInstance.address,
    constructorArguments: [
      nftContractAddress,
      '0x0000000000000000000000000000000000000000000000000000000000000000',
      '115792089237316195423570985008687907853269984665640564039457584007913129639935',
      0,
      '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
      1,
      2,
    ],
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
