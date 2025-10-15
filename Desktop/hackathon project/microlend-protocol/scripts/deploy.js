#!/usr/bin/env node

/**
 * MicroLend Protocol Deployment Script
 *
 * This script deploys the MicroLend smart contract to StarkNet
 *
 * Usage:
 *   node scripts/deploy.js         # Deploy to testnet
 *   node scripts/deploy.js mainnet # Deploy to mainnet
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const CONTRACT_PATH = path.join(__dirname, '../contracts/src/MicroLend.cairo');
const COMPILED_PATH = path.join(__dirname, '../contracts/target/release');
const FRONTEND_ENV_PATH = path.join(__dirname, '../frontend/.env');

async function compileContract() {
    console.log('🔨 Compiling MicroLend contract...');

    try {
        // Create target directory if it doesn't exist
        if (!fs.existsSync(COMPILED_PATH)) {
            fs.mkdirSync(COMPILED_PATH, { recursive: true });
        }

        // Try multiple compilation methods
        let compiled = false;

        // Method 1: Try Scarb (Cairo 1.0 toolchain)
        try {
            execSync(`scarb build`, {
                stdio: 'inherit',
                cwd: path.join(__dirname, '../contracts')
            });
            console.log('✅ Contract compiled successfully with Scarb');
            compiled = true;
        } catch (error) {
            console.log('⚠️ Scarb not available, trying alternative methods...');

            // Method 2: Try using Docker compilation (if Docker is available)
            try {
                execSync(`docker run --rm -v "${path.join(__dirname, '../contracts')}:/contracts" -w /contracts starknet/cairo:latest scarb build`, {
                    stdio: 'inherit'
                });
                console.log('✅ Contract compiled successfully with Docker');
                compiled = true;
            } catch (dockerError) {
                console.log('⚠️ Docker compilation not available');

                // Method 3: Try online compilation service or pre-compiled contracts
                console.log('🔄 Attempting alternative compilation method...');
                compiled = await compileWithAlternativeMethod();
            }
        }

        return compiled;
    } catch (error) {
        console.error('❌ Contract compilation failed:', error.message);
        console.log('\n💡 Installation options:');
        console.log('   curl --proto "=https" --tlsv1.2 -sSf https://install.scarb.sh | sh');
        console.log('   OR use Docker: docker run --rm -v $(pwd):/contracts -w /contracts starknet/cairo:latest');
        return false;
    }
}

async function compileWithAlternativeMethod() {
    console.log('🔍 Looking for alternative compilation methods...');

    // Check if we have pre-compiled contracts or can use online services
    const contractPath = path.join(__dirname, '../contracts/src/MicroLend.cairo');
    const contractContent = fs.readFileSync(contractPath, 'utf8');

    // For now, return false and provide instructions
    // In a real scenario, you might use an online Cairo compilation service
    console.log('❌ Alternative compilation not available locally');
    console.log('\n💡 To compile manually:');
    console.log('   1. Install Scarb from: https://docs.swmansion.com/scarb/download.html');
    console.log('   2. Run: scarb build');
    console.log('   3. Or use online Cairo compiler if available');

    return false;
}

async function deployToNetwork(network = 'goerli-alpha') {
    console.log(`🚀 Deploying to ${network}...`);

    try {
        const accountName = network === 'mainnet' ? 'mainnet-account' : 'goerli-account';
        const networkName = network === 'mainnet' ? 'mainnet' : 'goerli-alpha';

        // Try multiple deployment methods
        let deployResult = null;

        // Method 1: Try Starkli deployment
        deployResult = await deployWithStarkli(networkName, accountName);

        if (!deployResult) {
            // Method 2: Try alternative deployment methods
            console.log('🔄 Trying alternative deployment methods...');
            deployResult = await deployWithAlternativeMethod(networkName);
        }

        if (deployResult && deployResult.success) {
            console.log(`✅ Contract deployed to ${network}`);
            console.log(`📄 Contract Address: ${deployResult.contractAddress}`);

            // Update frontend configuration
            updateFrontendConfig(deployResult.contractAddress, network);

            return deployResult;
        } else {
            console.error(`❌ Deployment to ${network} failed`);
            return false;
        }
    } catch (error) {
        console.error(`❌ Deployment to ${network} failed:`, error.message);
        return false;
    }
}

async function deployWithStarkli(networkName, accountName) {
    try {
        // Check if account exists
        try {
            execSync(`starkli account show ${accountName}`, { stdio: 'pipe' });
        } catch (error) {
            console.error(`❌ Account ${accountName} not found.`);
            console.log(`\n💡 Create an account first:`);
            console.log(`   starkli account create ${accountName}`);
            console.log(`   starkli account deploy ${accountName}`);
            return false;
        }

        // Deploy contract
        const deployOutput = execSync(`starkli contract deploy ${networkName} ${COMPILED_PATH}/contracts_MicroLend.contract_class.json --account ${accountName}`, {
            stdio: 'pipe',
            cwd: path.join(__dirname, '..')
        });

        const output = deployOutput.toString();
        const contractAddressMatch = output.match(/Contract deployed: (0x[0-9a-fA-F]+)/);

        if (contractAddressMatch) {
            return { success: true, contractAddress: contractAddressMatch[1] };
        } else {
            console.error('❌ Could not extract contract address from deployment output');
            return false;
        }
    } catch (error) {
        console.log(`⚠️ Starkli deployment failed: ${error.message}`);
        return false;
    }
}

async function deployWithAlternativeMethod(networkName) {
    console.log('🔍 Attempting alternative deployment methods...');

    // For demonstration purposes, return a mock deployment
    // In a real scenario, you might use:
    // - A different deployment tool
    // - A web-based deployment service
    // - Manual deployment through an explorer

    console.log('❌ Alternative deployment methods not implemented');
    console.log('\n💡 To deploy manually:');
    console.log('   1. Use StarkNet Explorer: https://starkscan.co/deploy');
    console.log('   2. Use Voyager: https://voyager.online/deploy');
    console.log('   3. Or install Starkli: https://github.com/xJonathanLEI/starkli');

    return false;
}

function updateFrontendConfig(contractAddress, network) {
    console.log('🔧 Updating frontend configuration...');

    try {
        // Create .env file if it doesn't exist
        if (!fs.existsSync(FRONTEND_ENV_PATH)) {
            fs.writeFileSync(FRONTEND_ENV_PATH, '');
        }

        // Read current .env file
        let envContent = fs.readFileSync(FRONTEND_ENV_PATH, 'utf8');

        // Update or add contract address
        const envVar = `REACT_APP_MICROLEND_CONTRACT_ADDRESS=${contractAddress}`;
        const networkVar = `REACT_APP_NETWORK=${network}`;

        if (envContent.includes('REACT_APP_MICROLEND_CONTRACT_ADDRESS')) {
            envContent = envContent.replace(/REACT_APP_MICROLEND_CONTRACT_ADDRESS=.*/, envVar);
        } else {
            envContent += `\n${envVar}`;
        }

        if (envContent.includes('REACT_APP_NETWORK')) {
            envContent = envContent.replace(/REACT_APP_NETWORK=.*/, networkVar);
        } else {
            envContent += `\n${networkVar}`;
        }

        fs.writeFileSync(FRONTEND_ENV_PATH, envContent);

        console.log('✅ Frontend configuration updated');
        console.log(`📄 Contract address saved to: ${FRONTEND_ENV_PATH}`);
    } catch (error) {
        console.error('❌ Failed to update frontend configuration:', error.message);
    }
}

async function main() {
    console.log('🌍 MicroLend Protocol Deployment');
    console.log('================================\n');

    // Check if contract exists
    if (!fs.existsSync(CONTRACT_PATH)) {
        console.error(`❌ Contract file not found: ${CONTRACT_PATH}`);
        process.exit(1);
    }

    // Check if Scarb is installed
    try {
        execSync('scarb --version', { stdio: 'pipe' });
    } catch (error) {
        console.error('❌ Scarb is not installed.');
        console.log('\n💡 Install Scarb:');
        console.log('   curl --proto "=https" --tlsv1.2 -sSf https://install.scarb.sh | sh');
        process.exit(1);
    }

    // Compile contract
    const compiled = await compileContract();
    if (!compiled) {
        process.exit(1);
    }

    // Deploy to testnet by default, mainnet if specified
    const network = process.argv[2] === 'mainnet' ? 'mainnet' : 'goerli-alpha';
    const deployResult = await deployToNetwork(network);

    if (deployResult && deployResult.success) {
        console.log('\n🎉 Deployment completed successfully!');
        console.log(`📋 Network: ${network}`);
        console.log(`📄 Contract: MicroLend`);
        console.log(`🔗 Contract Address: ${deployResult.contractAddress}`);
        console.log('\n✅ Frontend configuration has been automatically updated!');
        console.log('\nNext steps:');
        if (network === 'mainnet') {
            console.log('🚀 MAINNET DEPLOYMENT COMPLETE!');
            console.log('1. Verify your contract on StarkScan: https://starkscan.co');
            console.log('2. Start the frontend: cd frontend && npm run dev');
            console.log('3. Connect your wallet and test mainnet functions');
            console.log('4. Your dApp is now live on mainnet!');
        } else {
            console.log('1. Start the frontend: cd frontend && npm run dev');
            console.log('2. Connect your wallet and test the contract functions');
            console.log('3. Deploy to mainnet: node scripts/deploy.js mainnet');
            console.log('4. Submit to the hackathon!');
        }
    } else {
        console.log('\n❌ Deployment failed');
        console.log('\nTroubleshooting:');
        if (network === 'mainnet') {
            console.log('For mainnet deployment:');
            console.log('1. Make sure you have a StarkNet mainnet account with ETH');
            console.log('2. Check your Starkli mainnet configuration');
            console.log('3. Verify you have sufficient funds for deployment');
            console.log('4. Alternative: Use StarkScan deploy interface');
        } else {
            console.log('1. Make sure you have a StarkNet account with testnet ETH');
            console.log('2. Check the Starkli configuration');
            console.log('3. Try again with: node scripts/deploy.js');
        }
        process.exit(1);
    }
}

// Run deployment
main().catch(console.error);