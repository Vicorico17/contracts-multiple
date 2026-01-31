const { ethers } = require('ethers');
const fs = require('fs');
const csvWriter = require('csv-writer').createObjectCsvWriter;

// Replace with your provider (e.g., Infura, Alchemy, or a public RPC endpoint)

const provider = new ethers.JsonRpcProvider('https://polygon-rpc.com/');

// Replace with your contract's address and ABI

const checkInContractAddress = '0x2B0a228e8c3b711477322B6eE3f4F85DF558Aa97';
const checkInContractABI = [
  'event UserCheckedIn(address indexed user, bool isArkadianHolder)',
];

// Replace with the Arkadians NFT contract address and ABI
const arkadiansContractAddress = '0x3c178321f5BC73494046a46b5A065F9211b7C65E';
const arkadiansContractABI = [
  'function balanceOf(address owner) view returns (uint256)',
];

const checkInContract = new ethers.Contract(checkInContractAddress, checkInContractABI, provider);
const arkadiansContract = new ethers.Contract(arkadiansContractAddress, arkadiansContractABI, provider);

async function getParticipants() {
  // Define the filter for the event
  const filter = checkInContract.filters.UserCheckedIn();

  // Specify the block range (from contract deployment to the latest block)
  const fromBlock = 64931522; // e.g., 12345678
  const toBlock = 'latest';

  // Fetch the events
  const events = await checkInContract.queryFilter(filter, fromBlock, toBlock);

  const participants = [];

  for (const event of events) {
    const user = event.args.user;

    // Retrieve the number of Arkadians held by the participant
    let numArkadians;
    try {
      numArkadians = await arkadiansContract.balanceOf(user);
      numArkadians = Number(numArkadians);
    } catch (error) {
      console.error(`Error fetching balance for address ${user}:`, error);
      numArkadians = 0;
    }

    participants.push({
      address: user,
      numArkadians: numArkadians,
    });
  }

  console.log('Total Participants:', participants.length);

  // Write to CSV
  const csvWriterInstance = csvWriter({
    path: 'participants_with_arkadians.csv',
    header: [
      { id: 'address', title: 'Address' },
      { id: 'numArkadians', title: 'NumArkadians' },
    ],
  });

  await csvWriterInstance.writeRecords(participants);

  console.log('Participants saved to participants_with_arkadians.csv');
}

getParticipants().catch(console.error);







