# Contracts Multiple

A comprehensive collection of smart contracts for various blockchain applications including gaming, voting, NFT interactions, and utility contracts.

## 📁 Project Structure

### 🎮 Gaming Contracts
- **1vs1/** - WesternShootout: 1vs1 wagered gaming with dispute resolution
- **decision-stone/** - RevealStoneChoice: Path selection mechanics
- **vote-stone/** - ArkadiansVoting: Voting system for game decisions
- **stone-checker/** - ArkadiansCheckIn: Check-in system with fee mechanics
- **final_stone_choice/** - NFTPathChooser: NFT-based path selection

### 🔧 Utility Contracts
- **convertererc1155/** - ERC1155 token converter and salon contracts
- **event-checker/** - Node.js event monitoring tool

## 🚀 Key Features

### Gaming Ecosystem
- Multi-player gaming with wager mechanics
- Dispute resolution systems
- Player statistics tracking
- Timeout handling
- Arbiter voting systems

### NFT Integration
- ERC721 and ERC1155 token support
- Path selection based on NFT ownership
- Token burning mechanics
- Approval systems

### Utility Tools
- Event monitoring and logging
- CSV export functionality
- Multi-chain support (Polygon)

## 🛠️ Technologies Used

- **Solidity** ^0.8.0 - Smart contract development
- **Hardhat** - Development environment
- **Foundry** - Testing and deployment framework
- **ThirdWeb** - Contract deployment and management
- **OpenZeppelin** - Secure contract libraries
- **Ethers.js** - Blockchain interaction
- **Node.js** - Backend utilities

## 📦 Installation

```bash
# Clone the repository
git clone https://github.com/Vicorico17/contracts-multiple.git
cd contracts-multiple

# Install dependencies for each project
# Navigate to specific contract directories and run:
npm install
# or
yarn install
```

## 🔧 Development

### For Foundry Projects (most contracts)
```bash
# Build
forge build

# Test
forge test

# Deploy
forge script script/Deploy.s.sol --rpc-url <RPC_URL> --private-key <PRIVATE_KEY> --broadcast
```

### For Hardhat Projects (convertererc1155)
```bash
# Build
npx hardhat compile

# Test
npx hardhat test

# Deploy
npx hardhat run scripts/deploy.js --network <NETWORK_NAME>
```

### For Node.js Tools (event-checker)
```bash
# Install dependencies
npm install

# Run event checker
node index.js
```

## 📋 Contract Details

### WesternShootout (1vs1)
- **Contract**: `WesternShootout`
- **Features**: Multi-game support, wager system, dispute resolution
- **Network**: Polygon Amoy
- **Address**: `0x17B6f309E57F684F643C4C3F8A91C6a8219C53f0`

### RevealStoneChoice (decision-stone)
- **Contract**: `RevealStoneChoice`
- **Features**: Path selection, NFT requirements, token burning

### ArkadiansVoting (vote-stone)
- **Contract**: `ArkadiansVoting`
- **Features**: Two-choice voting, pause/resume functionality

### ArkadiansCheckIn (stone-checker)
- **Contract**: `ArkadiansCheckIn`
- **Features**: Check-in system, NFT holder benefits

### NFTPathChooser (final_stone_choice)
- **Contract**: `NFTPathChooser`
- **Features**: Global path selection, NFT-based access control

## 🌐 Network Deployments

### Polygon Amoy Testnet
- **RPC URL**: https://rpc-amoy.polygon.technology/
- **Chain ID**: 80002
- **Currency Symbol**: POL
- **Block Explorer**: https://amoy.polygonscan.com/

## 🔐 Security Features

- ✅ Secure fund handling with proper balance checks
- ✅ State validation to prevent invalid operations
- ✅ Owner-only sensitive operations
- ✅ Protected winner declaration
- ✅ Automated fee calculation and distribution
- ✅ Timeout protection against abandoned games
- ✅ Dispute resolution for contested outcomes
- ✅ Gas-optimized operations

## 🧪 Testing

### Foundry Tests
```bash
# Run all tests
forge test

# Run specific test
forge test --match-test testFunctionName

# Run tests with gas report
forge test --gas-report
```

### Hardhat Tests
```bash
# Run all tests
npx hardhat test

# Run coverage
npx hardhat coverage
```

## 📚 Documentation

- [WesternShootout Documentation](./1vs1/README.md)
- [ThirdWeb Documentation](https://docs.thirdweb.com)
- [Foundry Book](https://book.getfoundry.sh)
- [Hardhat Documentation](https://hardhat.org/docs)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add some amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

For questions or support:
- GitHub: [@Vicorico17](https://github.com/Vicorico17)
- Repository: [contracts-multiple](https://github.com/Vicorico17/contracts-multiple)

---

Built with ❤️ for the blockchain development community