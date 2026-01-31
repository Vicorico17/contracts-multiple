const { expect, assert } = require('chai');
const { ethers } = require('hardhat');
const { Contract } = require('ethers');
const testTokenAbi = require('../contracts/abi/Erc1155.json');
const { generateRoot } = require('../scripts/generateMerkleRoot');
const { getProof } = require('../scripts/getMerkleProof');
// const erc20Abi = require('../contracts/abi/erc20.json');

describe('ERC1155Converter', function () {
  let converter;
  let erc1155Contract;
  let owner;
  let user;
  const accountAddress = '0x4274A49FBeB724D75b8ba7bfC55FC8495A15AD1E';
  const minterRole =
    '0x9f2df0fed2c77648de5860a4cc508cd0818c85b8b8a1ab4ceeef8d981c8956a6';
  const token = '0x179D19089f660Ca97d931C1FCbE0649C1AeDc480';
  const merkleProof =
    '0x0000000000000000000000000000000000000000000000000000000000000000';
  const quantityLimitPerWallet =
    '115792089237316195423570985008687907853269984665640564039457584007913129639935';
  const pricePerToken = ethers.utils.parseEther('0');
  const currency = '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE';
  const hairTokenId = 1;
  const wigTokenId = 2;
  let impersonatedSigner;
  const minimumTokenBalanceToBurn = 100;

  beforeEach(async function () {
    const ERC1155Converter = await ethers.getContractFactory(
      'ERC1155Converter'
    );
    converter = await ERC1155Converter.deploy(
      token,
      merkleProof,
      quantityLimitPerWallet,
      pricePerToken,
      currency,
      hairTokenId,
      wigTokenId
    );
    await converter.deployed();
    [owner, user] = await ethers.getSigners();
    erc1155Contract = new Contract(token, testTokenAbi, owner._signer);
    impersonatedSigner = await ethers.getImpersonatedSigner(accountAddress);
  });

  it('should swap tokens successfully', async function () {
    const root = generateRoot([converter.address]);
    const erc1155ContractOwenr = new Contract(
      token,
      testTokenAbi,
      impersonatedSigner
    );
    const claimCondition = [
      {
        startTimestamp: 1684311043,
        maxClaimableSupply: quantityLimitPerWallet,
        supplyClaimed: '0',
        quantityLimitPerWallet: '0',
        merkleRoot: root,
        pricePerToken: '0',
        currency: currency,
        metadata: '0x',
      },
    ];
    const txResult = await erc1155ContractOwenr.setClaimConditions(
      wigTokenId,
      claimCondition,
      false
    );
    console.log('claim condiitons set for token id 2', txResult.hash);
    await txResult.wait();
    // const purchaseToken = new Contract(
    //   '0x671b68fb02778d37a885699da79c13faf0d3c560',
    //   erc20Abi,
    //   impersonatedSigner
    // );
    // const purchaseTokenOwner = new Contract(
    //   '0x671b68fb02778d37a885699da79c13faf0d3c560',
    //   erc20Abi,
    //   owner._signer
    // );
    // const transferTx = await purchaseToken.transfer(owner.address, 7942000000);
    // await transferTx.wait();
    // const approveTxForToken = await purchaseTokenOwner.approve(
    //   token,
    //   7942000000
    // );
    // await approveTxForToken.wait();
    // await impersonatedSigner.sendTransaction({
    //   to: owner.address,
    //   value: ethers.utils.parseEther('100'), // Sends exactly 100 ether
    // });
    const allowlistProof = {
      proof: [merkleProof],
      quantityLimitPerWallet,
      pricePerToken: '10000000000000000',
      currency: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    };
    const tx = await erc1155Contract.claim(
      owner.address,
      hairTokenId,
      9000,
      '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
      '10000000000000000',
      allowlistProof,
      '0x',
      {
        value: ethers.BigNumber.from(allowlistProof.pricePerToken).mul(9000),
      }
    );
    tx.wait();
    const approveTx = await erc1155Contract.setApprovalForAll(
      converter.address,
      true
    );
    approveTx.wait();
    const eip1155ContractForOwner = new Contract(
      token,
      testTokenAbi,
      impersonatedSigner
    );
    const txForMinter = await eip1155ContractForOwner.grantRole(
      minterRole,
      converter.address
    );
    await txForMinter.wait();
    // await converter.connect(owner).updateWigNFTToMint(1);
    await converter.connect(owner).swapTokens();
    const userHairTokenBalance = await eip1155ContractForOwner.balanceOf(
      owner.address,
      hairTokenId
    );
    const userWigTokenBalance = await eip1155ContractForOwner.balanceOf(
      owner.address,
      wigTokenId
    );
    assert.equal(
      userHairTokenBalance.toNumber(),
      0,
      'Correct user hair token balance'
    );
    assert.equal(
      userWigTokenBalance.toNumber(),
      1,
      'Correct user wig token balance'
    );
  });

  it('should revert if token balance is insufficient', async function () {
    [owner, user] = await ethers.getSigners();
    const erc1155ContractUser = new Contract(token, testTokenAbi, user._signer);
    await erc1155ContractUser.setApprovalForAll(converter.address, true);

    await expect(converter.connect(user).swapTokens()).to.be.revertedWith(
      "Address Doesn't have reuired balance"
    );
  });

  it('should update the token address', async function () {
    const newToken = '0x5D4B4577333E18C5111eFbe96204e8FCFB5d1C42';
    await converter.connect(owner).updateToken(newToken);

    const updatedToken = await converter.token();
    assert.equal(updatedToken, newToken, 'Token address not updated');
  });

  it('should update the merkle proof', async function () {
    const newProof =
      '0x0000000000000000000000000000000000000000000000000000000000000000';
    await converter.connect(owner).updateMerkleProof(newProof);

    const updatedProof = await converter.merkleProof();
    assert.equal(updatedProof, newProof, 'Merkle proof not updated');
  });

  it('should update the quantity limit per wallet', async function () {
    const newLimit = 15;
    await converter.connect(owner).updateQuantityPerWallet(newLimit);

    const updatedLimit = await converter.quantityLimitPerWallet();
    assert.equal(
      updatedLimit,
      newLimit,
      'Quantity limit per wallet not updated'
    );
  });

  it('should update the price per token', async function () {
    const newPrice = ethers.utils.parseEther('12');
    await converter.connect(owner).updatePricePerToken(newPrice);

    const updatedPrice = await converter.pricePerToken();
    assert.equal(
      updatedPrice.toString(),
      newPrice.toString(),
      'Price per token not updated'
    );
  });

  it('should update the purchase currency', async function () {
    const newCurrency = '0x5D4B4577333E18C5111eFbe96204e8FCFB5d1C42';
    await converter.connect(owner).updatePurchaseCurrency(newCurrency);

    const updatedCurrency = await converter.currency();
    assert.equal(updatedCurrency, newCurrency, 'Purchase currency not updated');
  });

  it('should update the hair token ID', async function () {
    const newHairTokenId = 3;
    await converter.connect(owner).updateHairTokenId(newHairTokenId);

    const updatedHairTokenId = await converter.hairTokenId();
    assert.equal(
      updatedHairTokenId,
      newHairTokenId,
      'Hair token ID not updated'
    );
  });

  it('should update the wig token ID', async function () {
    const newWigTokenId = 4;
    await converter.connect(owner).updateWigTokenId(newWigTokenId);

    const updatedWigTokenId = await converter.wigTokenId();
    assert.equal(updatedWigTokenId, newWigTokenId, 'Wig token ID not updated');
  });

  it('should update the minimum token balance to burn', async function () {
    const newMinimumBalance = 200;
    await converter
      .connect(owner)
      .updateMinimumTokenBalanceToBurn(newMinimumBalance);

    const updatedMinimumBalance = await converter.minimumTokenBalanceToBurn();
    assert.equal(
      updatedMinimumBalance,
      newMinimumBalance,
      'Minimum token balance to burn not updated'
    );
  });

  it('should update the quantity of the wig NFT to mint', async function () {
    const newWigNftToMint = 2;
    await converter.connect(owner).updateWigNFTToMint(newWigNftToMint);

    const updatedWigNftToMint = await converter.wigNftToMint();
    assert.equal(
      updatedWigNftToMint,
      newWigNftToMint,
      'Wig NFT quantity to mint not updated'
    );
  });

  it('updateToken should revert if the caller is not the owner', async function () {
    await expect(converter.connect(user).updateToken(token)).to.be.revertedWith(
      'Ownable: caller is not the owner'
    );
  });
  it('updateMerkleProof should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updateMerkleProof(merkleProof)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updateQuantityPerWallet should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updateQuantityPerWallet(quantityLimitPerWallet)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updatePricePerToken should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updatePricePerToken(pricePerToken)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updatePurchaseCurrency should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updatePurchaseCurrency(currency)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updateHairTokenId should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updateHairTokenId(hairTokenId)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updateWigTokenId should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updateWigTokenId(wigTokenId)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updateMinimumTokenBalanceToBurn should revert if the caller is not the owner', async function () {
    await expect(
      converter
        .connect(user)
        .updateMinimumTokenBalanceToBurn(minimumTokenBalanceToBurn)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('updateWigNFTToMint should revert if the caller is not the owner', async function () {
    await expect(
      converter.connect(user).updateWigNFTToMint(1)
    ).to.be.revertedWith('Ownable: caller is not the owner');
  });
  it('should set the token address correctly', async function () {
    const updatedToken = await converter.token();
    assert.equal(updatedToken, token, 'Token address not set correctly');
  });
  it('should run if merkle proof is not to bytes0', async function () {
    const root = generateRoot([converter.address, owner.address]);
    const proof = getProof([converter.address, owner.address]);
    await converter.updateMerkleProof(proof[0]);
    const erc1155ContractOwenr = new Contract(
      token,
      testTokenAbi,
      impersonatedSigner
    );
    const claimCondition = [
      {
        startTimestamp: 1684311043,
        maxClaimableSupply: quantityLimitPerWallet,
        supplyClaimed: '0',
        quantityLimitPerWallet: '0',
        merkleRoot: root,
        pricePerToken: '0',
        currency: currency,
        metadata: '0x',
      },
    ];
    const txResult = await erc1155ContractOwenr.setClaimConditions(
      wigTokenId,
      claimCondition,
      false
    );
    await txResult.wait();
    const allowlistProof = {
      proof: [],
      quantityLimitPerWallet,
      pricePerToken: '10000000000000000',
      currency: '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
    };
    const tx = await erc1155Contract.claim(
      owner.address,
      hairTokenId,
      9000,
      '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
      '10000000000000000',
      allowlistProof,
      '0x',
      {
        value: ethers.BigNumber.from(allowlistProof.pricePerToken).mul(9000),
      }
    );
    tx.wait();
    const approveTx = await erc1155Contract.setApprovalForAll(
      converter.address,
      true
    );
    approveTx.wait();
    const eip1155ContractForOwner = new Contract(
      token,
      testTokenAbi,
      impersonatedSigner
    );
    const txForMinter = await eip1155ContractForOwner.grantRole(
      minterRole,
      converter.address
    );
    await txForMinter.wait();
    await converter.connect(owner).swapTokens();
    const userHairTokenBalance = await eip1155ContractForOwner.balanceOf(
      owner.address,
      hairTokenId
    );
    const userWigTokenBalance = await eip1155ContractForOwner.balanceOf(
      owner.address,
      wigTokenId
    );
    assert.equal(
      userHairTokenBalance.toNumber(),
      0,
      'Correct user hair token balance'
    );
    assert.equal(
      userWigTokenBalance.toNumber(),
      2,
      'Correct user wig token balance'
    );
  });

  it('should fail with error !Qty', async function () {
    const members = [converter.address];
    const root = generateRoot(members);
    const expectedProof = getProof(members);
    const erc1155ContractOwenr = new Contract(
      token,
      testTokenAbi,
      impersonatedSigner
    );
    const claimCondition = [
      {
        startTimestamp: 1687268223,
        maxClaimableSupply: quantityLimitPerWallet,
        supplyClaimed: '0',
        quantityLimitPerWallet: '0',
        merkleRoot: root,
        pricePerToken: '0',
        currency: currency,
        metadata: '0x',
      },
    ];
    const txResult = await erc1155ContractOwenr.setClaimConditions(
      wigTokenId,
      claimCondition,
      false
    );
    await txResult.wait();
    const allowlistProof = {
      proof: expectedProof || [],
      quantityLimitPerWallet,
      pricePerToken: '0',
      currency: currency,
    };
    const erc1155ContractUser = new Contract(token, testTokenAbi, user._signer);
    await expect(
      erc1155ContractUser.claim(
        user.address,
        wigTokenId,
        1,
        '0xEeeeeEeeeEeEeeEeEeEeeEEEeeeeEeeeeeeeEEeE',
        '0',
        allowlistProof,
        '0x',
        {
          value: ethers.BigNumber.from(allowlistProof.pricePerToken).mul(1),
        }
      )
    ).to.be.revertedWith('!Qty');
  });
});
