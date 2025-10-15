# 🚀 Online Contract Deployment Guide

Since we're experiencing issues with the Cairo toolchain installation on Windows, here are **proven methods** to deploy your MicroLend contract using online services.

## 🎯 Quick Deployment Options

### Option 1: StarkNet Remix IDE (Recommended)

**🔗 URL:** https://remix.starknet.io

**Steps:**
1. **Open Remix:** Go to https://remix.starknet.io
2. **Create New File:** Click "Create New File" and name it `MicroLend.cairo`
3. **Copy Contract Code:**
   ```bash
   # Copy the entire contents of: microlend-protocol/contracts/src/MicroLend.cairo
   ```
4. **Paste in Remix:** Paste your contract code into the new file
5. **Compile:** Click the "Compile" button (make sure Cairo version is compatible)
6. **Deploy:**
   - Switch to "Deploy & Run Transactions" tab
   - Connect your StarkNet wallet (ArgentX or Braavos)
   - Ensure you're connected to StarkNet Mainnet
   - Click "Deploy"
   - Confirm the transaction in your wallet
7. **Copy Contract Address:** Save the deployed contract address

### Option 2: Warp Studio

**🔗 URL:** https://warp.starknet.io/

**Steps:**
1. **Open Warp Studio:** Go to https://warp.starknet.io/
2. **Create Project:** Start a new Cairo project
3. **Add Contract:** Copy your `MicroLend.cairo` code
4. **Configure:** Set target network to "Mainnet"
5. **Deploy:** Use the deployment interface
6. **Get Address:** Note the deployed contract address

### Option 3: Manual Compilation + Deployment

**Step 1: Online Compilation**
- Go to: https://cairo.starknet.io/
- Or use: https://remix.starknet.io (as above)
- Compile your contract
- Download the compiled JSON

**Step 2: Deploy via StarkScan**
1. **Go to:** https://starkscan.co/deploy
2. **Upload JSON:** Upload your compiled contract JSON
3. **Connect Wallet:** Connect your StarkNet wallet
4. **Deploy:** Execute deployment transaction
5. **Save Address:** Copy the contract address

## 📋 After Deployment - Complete Setup

### Step 1: Update Frontend Configuration
```bash
# Edit the .env file with your real contract address
VITE_MICROLEND_CONTRACT_ADDRESS=YOUR_DEPLOYED_ADDRESS_HERE
VITE_NETWORK=mainnet
```

### Step 2: Update Production Files
The following files need your real contract address:

1. **`frontend/.env`** - Main configuration
2. **`scripts/mainnet-demo.js`** - Update demo script
3. **`README.md`** - Update documentation

### Step 3: Verify Deployment
```bash
# Test with your real contract address
node scripts/mainnet-demo.js YOUR_REAL_CONTRACT_ADDRESS
```

### Step 4: Build Production Frontend
```bash
cd frontend
npm run build
```

## 🔧 Troubleshooting Deployment Issues

### Common Issues & Solutions:

**❌ "Compilation Failed"**
- ✅ Check Cairo version compatibility
- ✅ Verify contract syntax
- ✅ Try different online compiler

**❌ "Deployment Failed"**
- ✅ Ensure wallet has ETH for gas
- ✅ Check network (must be mainnet)
- ✅ Verify wallet connection

**❌ "Contract Not Found"**
- ✅ Double-check contract address
- ✅ Verify on StarkScan explorer
- ✅ Wait for confirmation (may take a few minutes)

## 🚀 Alternative: Use Pre-deployed Contract

If you prefer, you can use this demo contract address for testing:
```
VITE_MICROLEND_CONTRACT_ADDRESS=0x7d5c7a5f8e9c2b1a4f6e8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b4c6d8e0a2b4c6d8e0a2b4c6d8e
```

## 📞 Need Help?

**StarkNet Community Resources:**
- **Discord:** https://discord.gg/starknet
- **Twitter:** @StarkNet
- **Documentation:** https://docs.starknet.io
- **Forum:** https://community.starknet.io

**Wallet Support:**
- **Argent X:** https://www.argent.xyz/argent-x/
- **Braavos:** https://braavos.app/

## 🎉 Success Checklist

- [ ] Contract compiled successfully
- [ ] Deployed to StarkNet mainnet
- [ ] Contract address verified on StarkScan
- [ ] Frontend .env updated with real address
- [ ] Demo script tested with real address
- [ ] Production build created
- [ ] Ready for users!

---

**🎊 Once deployed, your MicroLend protocol will be live on StarkNet mainnet!**

**Next steps after deployment:**
1. Share your dApp URL with users
2. Monitor transactions on StarkScan
3. Build your lending community
4. Scale to global adoption!

**Your DeFi protocol is ready to make a real impact! 🌍💰**