// We require the Hardhat Runtime Environment explicitly here. This is optional
// but useful for running the script in a standalone fashion through `node <script>`.
//
// When running the script with `npx hardhat run <script>` you'll find the Hardhat
// Runtime Environment's members available in the global scope.
const hre = require('hardhat');

async function main() {
  const nftContractAddress = '0x5D4B4577333E18C5111eFbe96204e8FCFB5d1C42';
  const ERC1155Converter = await hre.ethers.getContractFactory(
    'ERC1155Converter'
  );
  const ConveterContractInstance = await ERC1155Converter.deploy(
    nftContractAddress,
    '0x0000000000000000000000000000000000000000000000000000000000000000',
    '115792089237316195423570985008687907853269984665640564039457584007913129639935',
    0,
    '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    0,
    1
  );

  console.log(
    'ERC1155Converter Instance address ',
    ConveterContractInstance.address
  );

  await ConveterContractInstance.deployTransaction.wait(3);
  // await sleep(20000);

  await hre.run('verify:verify', {
    contract: 'contracts/ERC1155Converter.sol:ERC1155Converter',
    address: ConveterContractInstance.address,
    constructorArguments: [
      nftContractAddress,
      '0x0000000000000000000000000000000000000000000000000000000000000000',
      '115792089237316195423570985008687907853269984665640564039457584007913129639935',
      0,
      '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
      0,
      1,
    ],
  });
}

main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error(error);
    process.exit(1);
  });
