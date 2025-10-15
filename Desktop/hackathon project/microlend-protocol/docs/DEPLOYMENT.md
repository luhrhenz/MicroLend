# 🚀 MicroLend Protocol Deployment Guide

## 🎯 Real Blockchain Integration Ready!

This deployment guide will help you deploy MicroLend with **actual StarkNet blockchain integration** - no more mock data!

## Prerequisites

Before deploying, ensure you have the following installed:

1. **Scarb** - Modern Cairo build system
2. **Starkli CLI** - For StarkNet contract deployment
3. **Node.js** - For running deployment scripts
4. **Git** - For version control

## Installation

### 1. Install Scarb (Cairo Build System)

```bash
# Install Scarb (replaces old starknet-compile)
curl --proto '=https' --tlsv1.2 -sSf https://install.scarb.sh | sh

# Add to PATH
source ~/.bashrc
```

### 2. Install Starkli

```bash
# Install Starkli CLI
curl --proto '=https' --tlsv1.2 -sSf https://install.starkli.xyz | sh

# Add to PATH
source ~/.bashrc
```

### 3. Set Up StarkNet Accounts

```bash
# Create accounts for both networks
starkli account create goerli-account
starkli account create mainnet-account

# Deploy your accounts (required before using them)
starkli account deploy goerli-account
starkli account deploy mainnet-account
```

### 4. Fund Your Accounts

**Testnet (Goerli):**
- Visit [StarkNet Goerli Faucet](https://faucet.goerli.starknet.io/)
- Fund your goerli-account address with testnet ETH

**Mainnet:**
- Purchase ETH on StarkNet mainnet
- Send to your mainnet-account address

## 🚀 One-Command Deployment

### Quick Deploy to Testnet

```bash
cd microlend-protocol

# Deploy to testnet (recommended for development)
node scripts/deploy.js

# Deploy to mainnet (production)
node scripts/deploy.js mainnet
```

The deployment script will automatically:
- ✅ Compile your Cairo contract with Scarb
- ✅ Deploy to the specified network
- ✅ Extract the contract address
- ✅ Update your frontend `.env` file
- ✅ Display next steps

### Manual Deployment (Advanced)

```bash
# 1. Compile contract
cd contracts && scarb build

# 2. Deploy to testnet
starkli contract deploy goerli-alpha \
  target/release/contracts_MicroLend.contract_class.json \
  --account goerli-account \
  <OWNER_ADDRESS>

# 3. Update frontend config manually
echo "REACT_APP_MICROLEND_CONTRACT_ADDRESS=<DEPLOYED_ADDRESS>" > frontend/.env
```

### 3. Verify Deployment

```bash
# Check contract on StarkNet explorer
starkli contract call <CONTRACT_ADDRESS> get_total_loans --network goerli-alpha

# Test contract functions
starkli contract invoke <CONTRACT_ADDRESS> create_loan \
  --network goerli-alpha \
  --account myaccount \
  <BORROWER_ADDRESS> <AMOUNT> <INTEREST_RATE> <DURATION>
```

## ⚡ Real Blockchain Integration Features

After deployment, your MicroLend dApp will have **actual blockchain functionality**:

### ✅ What Works with Real Contracts

- **🔐 Wallet Connection**: Real StarkNet wallet integration
- **📝 Loan Creation**: Actual blockchain loan records
- **💰 Loan Funding**: Real lenders funding real loans
- **💳 Loan Repayment**: Actual repayment transactions
- **⭐ Community Endorsements**: Real reputation system
- **📊 Live Statistics**: Real-time blockchain data
- **🔍 Transaction History**: Actual transaction records

### ⚙️ Automatic Configuration

The deployment script automatically:
- Updates `frontend/.env` with your contract address
- Configures network settings
- Sets up proper ABI references

### 🧪 Testing Real Integration

```bash
cd frontend

# Start development server with real blockchain integration
npm run dev

# The app will now:
# ✅ Connect to real StarkNet wallets
# ✅ Display real blockchain data
# ✅ Execute actual smart contract calls
# ✅ Show real transaction hashes
```

## 🔧 Configuration Files

### Frontend Environment Variables

Your `.env` file is automatically updated with:

```bash
# Real contract address (auto-updated by deployment script)
REACT_APP_MICROLEND_CONTRACT_ADDRESS=0x1234567890abcdef...

# Network setting
REACT_APP_NETWORK=testnet
```

### Contract ABI Integration

The frontend automatically uses the correct contract ABI for:
- `create_loan()` - Create new loan applications
- `fund_loan()` - Fund existing loans
- `repay_loan()` - Process loan repayments
- `get_loan()` - Fetch loan details
- `endorse_borrower()` - Community credit scoring

## 🚀 Verification Steps

### 1. Deploy Contract
```bash
node scripts/deploy.js
# ✅ Contract deployed to StarkNet
# ✅ Frontend .env updated automatically
```

### 2. Start Frontend
```bash
cd frontend && npm run dev
# ✅ Real blockchain integration active
```

### 3. Test Functions
- **Connect Wallet**: Real StarkNet wallet connection
- **Create Loan**: Actual blockchain transaction
- **View Loans**: Real loan data from contract
- **Check Balance**: Real wallet balance

### 4. Verify on Explorer
- **Contract Address**: Check on [StarkScan](https://starkscan.co/)
- **Transactions**: View real transaction history
- **Loan Records**: Verify on-chain loan data

## 🛠️ Troubleshooting Real Integration

### Common Deployment Issues

**❌ "Scarb not found"**
```bash
# Install Scarb first
curl --proto '=https' --tlsv1.2 -sSf https://install.scarb.sh | sh
source ~/.bashrc
```

**❌ "Account not funded"**
- **Testnet**: Use [StarkNet Faucet](https://faucet.goerli.starknet.io/)
- **Mainnet**: Purchase real ETH and bridge to StarkNet

**❌ "Contract deployment failed"**
- Check account has enough testnet ETH
- Verify Scarb is properly installed
- Ensure contract compiles without errors

**❌ "Frontend can't connect to contract"**
- Check `.env` file has correct contract address
- Verify network matches (testnet/mainnet)
- Ensure wallet is on correct network

### Real Blockchain Testing

**✅ Test Real Loan Creation**
1. Connect StarkNet wallet
2. Fill loan application form
3. Submit - should create real blockchain transaction
4. Check transaction on StarkScan

**✅ Test Real Loan Funding**
1. Switch to lender account/wallet
2. View available loans (from real blockchain)
3. Fund a loan - should execute real contract call
4. Verify transaction success

**✅ Test Real Repayment**
1. Switch back to borrower account
2. View active loans (real blockchain data)
3. Make repayment - should update real contract state

## 📊 Production Considerations

### For Mainnet Deployment

1. **🔒 Security Audit**: Essential for production
2. **⚡ Performance**: Real blockchain calls are fast on StarkNet
3. **💰 Cost Optimization**: StarkNet fees are very low
4. **📈 Scalability**: Can handle high transaction volumes

### Real vs Mock Comparison

| Feature | Before (Mock) | After (Real Blockchain) |
|---------|---------------|------------------------|
| Wallet Connection | ❌ Fake | ✅ Real StarkNet |
| Loan Creation | ❌ Mock data | ✅ Real contract calls |
| Transaction History | ❌ Simulated | ✅ Actual blockchain |
| Balance Display | ❌ Hardcoded | ✅ Real wallet balance |
| Network Fees | ❌ None | ✅ Real StarkNet fees |

## 🎯 Hackathon Ready Features

Your deployed MicroLend now includes:

- ✅ **Real StarkNet Integration** - Actual blockchain functionality
- ✅ **Live Contract Interaction** - No more mock data
- ✅ **Real Transaction History** - Actual blockchain records
- ✅ **Community Credit Scoring** - Working endorsement system
- ✅ **Multi-wallet Support** - ArgentX, Braavos, MetaMask
- ✅ **Network Flexibility** - Testnet and mainnet ready

## 🚀 Next Steps

1. **Deploy**: `node scripts/deploy.js`
2. **Test**: `cd frontend && npm run dev`
3. **Connect**: Use real StarkNet wallet
4. **Create**: Real loan transactions
5. **Submit**: To hackathon with confidence!

---

## 🎉 **CONGRATULATIONS!**

Your MicroLend Protocol now has **REAL BLOCKCHAIN INTEGRATION**! 🎉

**No more mock data** - your dApp now interacts with actual StarkNet smart contracts, making it truly Web3-native and hackathon-ready!

**Key Achievement**: ✅ **Real StarkNet Contract Integration Complete**