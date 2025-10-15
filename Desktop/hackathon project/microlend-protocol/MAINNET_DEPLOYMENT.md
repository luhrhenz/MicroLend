# 🚀 MicroLend Mainnet Deployment Guide

## Overview
This guide provides step-by-step instructions for deploying the MicroLend protocol to StarkNet mainnet and setting up production infrastructure.

## Prerequisites

### 1. StarkNet Account Setup
- **Mainnet Account**: You need a StarkNet mainnet account with sufficient ETH for deployment
- **Account Types**:
  - Argent X wallet
  - Braavos wallet
  - Hardware wallet (Ledger)

### 2. Development Tools
Choose one of the following approaches:

#### Option A: Local Development Environment
```bash
# Install Scarb (Cairo toolchain)
curl --proto "=https" --tlsv1.2 -sSf https://install.scarb.sh | sh

# Install Starkli (Deployment tool)
# Download from: https://github.com/xJonathanLEI/starkli/releases
```

#### Option B: Docker Environment
```bash
# Use official StarkNet Docker image
docker run --rm -v $(pwd):/contracts -w /contracts starknet/cairo:latest scarb build
```

## Deployment Steps

### Step 1: Contract Compilation
```bash
cd microlend-protocol/contracts

# Compile the contract
scarb build

# Verify compilation artifacts
ls -la target/release/
# Should contain: contracts_MicroLend.contract_class.json
```

### Step 2: Contract Deployment

#### Option A: Using Starkli (Recommended)
```bash
# 1. Create mainnet account (if not exists)
starkli account create mainnet-account

# 2. Deploy account to mainnet
starkli account deploy mainnet-account --network mainnet

# 3. Fund your account with ETH (use StarkGate or bridge)

# 4. Deploy contract
starkli contract deploy mainnet \
  target/release/contracts_MicroLend.contract_class.json \
  --account mainnet-account

# 5. Save the deployed contract address
```

#### Option B: Using StarkScan Deploy Interface
1. Go to [StarkScan Deploy](https://starkscan.co/deploy)
2. Upload your compiled contract JSON
3. Connect your mainnet wallet
4. Deploy and save the contract address

#### Option C: Using Voyager
1. Go to [Voyager Deploy](https://voyager.online/deploy)
2. Upload your compiled contract
3. Deploy with your wallet

### Step 3: Verify Deployment
```bash
# Check contract on StarkScan
starkli contract show <CONTRACT_ADDRESS> --network mainnet

# Test contract functions
starkli call <CONTRACT_ADDRESS> get_total_loans --network mainnet
```

### Step 4: Frontend Configuration
```bash
cd microlend-protocol/frontend

# Create production environment file
cp .env.example .env

# Edit .env with mainnet contract address
# REACT_APP_MICROLEND_CONTRACT_ADDRESS=<YOUR_DEPLOYED_ADDRESS>
# REACT_APP_NETWORK=mainnet
```

### Step 5: Build Production Frontend
```bash
npm run build

# Deploy frontend to your hosting service
# (Vercel, Netlify, IPFS, etc.)
```

## Contract Addresses & Configuration

After deployment, update the following files:

### Frontend Configuration
```javascript
// src/config/networks.js
export const networks = {
  mainnet: {
    name: 'StarkNet Mainnet',
    chainId: '0x534e5f4d41494e',
    rpcUrl: 'https://starknet-mainnet.public.blastapi.io/rpc/v0_7',
    contractAddress: '<YOUR_DEPLOYED_ADDRESS>',
    explorerUrl: 'https://starkscan.co',
  }
};
```

### Contract Verification
- **StarkScan**: https://starkscan.co/contract/<ADDRESS>
- **Voyager**: https://voyager.online/contract/<ADDRESS>

## Security Considerations

### Pre-Deployment Checklist
- [ ] Contract code reviewed and audited
- [ ] Test coverage > 95%
- [ ] No hardcoded sensitive data
- [ ] Proper access controls implemented
- [ ] Emergency pause mechanism included

### Post-Deployment
- [ ] Verify all contract functions work correctly
- [ ] Test with real funds (small amounts first)
- [ ] Monitor contract for unusual activity
- [ ] Set up alerts for large transactions

## Monitoring & Analytics Setup

### Contract Monitoring
```bash
# Monitor contract events
starkli event <CONTRACT_ADDRESS> --network mainnet --from-block latest

# Set up monitoring dashboard
# Use: Dune Analytics, Nansen, or custom solution
```

### Performance Monitoring
- Transaction success rate
- Gas usage patterns
- Contract interaction frequency
- Error rates and types

## Support & Troubleshooting

### Common Issues

#### Deployment Fails
1. **Insufficient funds**: Ensure account has enough ETH
2. **Network congestion**: Wait and retry during low traffic
3. **Invalid bytecode**: Recompile and verify contract

#### Contract Interaction Issues
1. **Wrong network**: Verify frontend points to mainnet
2. **Invalid ABI**: Ensure contract ABI matches deployed version
3. **Wallet connection**: Check wallet network configuration

### Getting Help
- **StarkNet Discord**: https://discord.gg/starknet
- **StarkNet Documentation**: https://docs.starknet.io
- **Cairo Documentation**: https://cairo-lang.org/docs

## Production Maintenance

### Regular Tasks
- [ ] Monitor contract health daily
- [ ] Update dependencies monthly
- [ ] Review and apply security patches
- [ ] Backup private keys securely
- [ ] Monitor gas costs and optimize if needed

### Emergency Procedures
1. **Contract Issues**: Use emergency pause if available
2. **Security Incidents**: Contact StarkNet security team
3. **Key Compromise**: Deploy new contract and migrate users

## Success Metrics

Track these metrics post-deployment:
- **Total Value Locked (TVL)**
- **Active Users (Daily/Monthly)**
- **Transaction Volume**
- **Loan Default Rate**
- **Community Engagement**

## Next Steps After Deployment

1. **Announce Deployment**: Share contract address on social media
2. **Community Building**: Engage with StarkNet community
3. **Marketing**: Promote your protocol features
4. **Partnerships**: Explore DeFi integrations
5. **Governance**: Set up DAO for protocol parameters

---

**Congratulations!** 🎉 Your MicroLend protocol is now live on StarkNet mainnet!

Remember to:
- Keep your private keys secure
- Monitor contract activity regularly
- Engage with the community
- Plan for future upgrades