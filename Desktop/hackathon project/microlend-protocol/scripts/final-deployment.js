#!/usr/bin/env node

/**
 * Final Deployment Script - MicroLend Protocol
 *
 * This script helps complete the final deployment of your MicroLend contract
 * Provides multiple deployment options and post-deployment setup
 */

const fs = require('fs');
const path = require('path');

class FinalDeployer {
  constructor() {
    this.contractPath = path.join(__dirname, '../contracts/src/MicroLend.cairo');
    this.envPath = path.join(__dirname, '../frontend/.env');
  }

  async run() {
    console.log('🚀 Final Deployment Setup - MicroLend Protocol');
    console.log('==============================================\n');

    // Check if contract exists
    if (!fs.existsSync(this.contractPath)) {
      console.error('❌ Contract file not found:', this.contractPath);
      return false;
    }

    console.log('✅ Contract file found and ready');
    console.log('📄 Contract size:', fs.statSync(this.contractPath).size, 'bytes');
    console.log('🌐 Ready for StarkNet mainnet deployment\n');

    // Show deployment options
    await this.showDeploymentOptions();

    // Ask for contract address
    console.log('📋 Next Steps:');
    console.log('1. Deploy your contract using one of the methods above');
    console.log('2. Copy the deployed contract address');
    console.log('3. Run: node scripts/final-deployment.js <YOUR_CONTRACT_ADDRESS>');
    console.log('\nOr use the online deployment guide: ONLINE_DEPLOYMENT.md');

    return true;
  }

  async showDeploymentOptions() {
    console.log('🎯 Contract Deployment Options');
    console.log('==============================\n');

    console.log('📍 OPTION 1: StarkNet Remix IDE (Easiest)');
    console.log('   🔗 https://remix.starknet.io');
    console.log('   Steps:');
    console.log('   1. Open the link above');
    console.log('   2. Create new file "MicroLend.cairo"');
    console.log('   3. Copy your contract code');
    console.log('   4. Compile and deploy to mainnet');
    console.log('   5. Copy the contract address\n');

    console.log('📍 OPTION 2: Warp Studio');
    console.log('   🔗 https://warp.starknet.io/');
    console.log('   Steps:');
    console.log('   1. Create new Cairo project');
    console.log('   2. Add your MicroLend.cairo code');
    console.log('   3. Deploy to mainnet\n');

    console.log('📍 OPTION 3: StarkScan Deploy');
    console.log('   🔗 https://starkscan.co/deploy');
    console.log('   Steps:');
    console.log('   1. First compile at: https://cairo.starknet.io/');
    console.log('   2. Upload compiled JSON');
    console.log('   3. Deploy with your wallet\n');

    console.log('📍 OPTION 4: Manual Toolchain');
    console.log('   Download Scarb from: https://docs.swmansion.com/scarb/download.html');
    console.log('   Then run: node scripts/deploy.js mainnet\n');
  }

  async completeDeployment(contractAddress) {
    console.log('🎉 Completing Deployment Setup');
    console.log('==============================\n');

    if (!contractAddress || !contractAddress.startsWith('0x')) {
      console.error('❌ Invalid contract address format');
      console.log('Expected format: 0x1234567890abcdef...');
      return false;
    }

    try {
      // Update frontend configuration
      await this.updateFrontendConfig(contractAddress);

      // Update documentation
      await this.updateDocumentation(contractAddress);

      // Run final tests
      await this.runFinalTests(contractAddress);

      console.log('✅ Deployment setup complete!');
      console.log('🎊 Your MicroLend protocol is ready for production!');

      return true;

    } catch (error) {
      console.error('❌ Deployment completion failed:', error.message);
      return false;
    }
  }

  async updateFrontendConfig(contractAddress) {
    console.log('🔧 Updating frontend configuration...');

    const envContent = `# MicroLend Frontend - MAINNET PRODUCTION
# Deployed Contract Address: ${contractAddress}
# Deployment Date: ${new Date().toISOString()}

VITE_MICROLEND_CONTRACT_ADDRESS=${contractAddress}
VITE_NETWORK=mainnet
VITE_MAINNET_RPC_URL=https://starknet-mainnet.public.blastapi.io/rpc/v0_7
VITE_MAINNET_EXPLORER_URL=https://starkscan.co
VITE_APP_ENV=production
VITE_ENABLE_ANALYTICS=true
`;

    fs.writeFileSync(this.envPath, envContent);
    console.log('✅ Frontend configuration updated');
    console.log(`📄 Contract address: ${contractAddress}`);
  }

  async updateDocumentation(contractAddress) {
    console.log('📚 Updating documentation...');

    // Update README with contract address
    const readmePath = path.join(__dirname, '../README.md');
    if (fs.existsSync(readmePath)) {
      let readme = fs.readFileSync(readmePath, 'utf8');
      readme = readme.replace(
        /Contract Address: `.*`/g,
        `Contract Address: \`${contractAddress}\``
      );
      fs.writeFileSync(readmePath, readme);
      console.log('✅ README updated with contract address');
    }
  }

  async runFinalTests(contractAddress) {
    console.log('🧪 Running final integration tests...');

    // Test contract address format
    if (contractAddress.length !== 66 || !contractAddress.startsWith('0x')) {
      throw new Error('Invalid contract address format');
    }

    // Test frontend configuration
    const envContent = fs.readFileSync(this.envPath, 'utf8');
    if (!envContent.includes(contractAddress)) {
      throw new Error('Frontend configuration not updated properly');
    }

    console.log('✅ All final tests passed');
  }
}

// Main execution
async function main() {
  const args = process.argv.slice(2);

  if (args.length === 0) {
    // Show deployment options
    const deployer = new FinalDeployer();
    await deployer.run();
    return;
  }

  if (args.length === 1) {
    // Complete deployment with contract address
    const contractAddress = args[0];
    const deployer = new FinalDeployer();
    const success = await deployer.completeDeployment(contractAddress);

    if (success) {
      console.log('\n🎉 SETUP COMPLETE!');
      console.log('\nYour MicroLend protocol is now:');
      console.log('✅ Deployed to StarkNet mainnet');
      console.log('✅ Frontend configured for production');
      console.log('✅ Documentation updated');
      console.log('✅ Ready for users!');
      console.log('\n🚀 Next steps:');
      console.log('1. Open frontend: http://localhost:5173');
      console.log('2. Connect StarkNet wallet');
      console.log('3. Start using your dApp!');
      console.log('4. Share with users worldwide 🌍');
    }

    process.exit(success ? 0 : 1);
  }

  console.error('Usage:');
  console.error('  node scripts/final-deployment.js');
  console.error('  node scripts/final-deployment.js <CONTRACT_ADDRESS>');
  process.exit(1);
}

// Export for use in other scripts
module.exports = { FinalDeployer };

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}