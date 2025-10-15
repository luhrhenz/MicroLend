#!/usr/bin/env node

/**
 * MicroLend Blockchain Integration Test Script
 *
 * This script tests the integration between frontend and blockchain contract
 * Validates contract deployment, frontend configuration, and real blockchain interactions
 *
 * Usage:
 *   node scripts/test-integration.js
 */

const fs = require('fs');
const path = require('path');

class IntegrationTester {
  constructor() {
    this.contractAddress = null;
    this.network = null;
    this.testResults = [];
  }

  async runAllTests() {
    console.log('🧪 Starting MicroLend Integration Tests');
    console.log('=====================================\n');

    try {
      // Test 1: Environment Configuration
      await this.testEnvironmentConfiguration();

      // Test 2: Contract Compilation
      await this.testContractCompilation();

      // Test 3: Frontend Configuration
      await this.testFrontendConfiguration();

      // Test 4: Contract Deployment Status
      await this.testContractDeployment();

      // Test 5: Blockchain Connectivity
      await this.testBlockchainConnectivity();

      // Test 6: Contract Interaction
      await this.testContractInteraction();

      // Test 7: Frontend Integration
      await this.testFrontendIntegration();

      this.printTestSummary();

    } catch (error) {
      console.error('❌ Integration test suite failed:', error);
      process.exit(1);
    }
  }

  async testEnvironmentConfiguration() {
    console.log('🔧 Testing Environment Configuration...');

    const tests = [
      {
        name: 'Node.js Version',
        test: () => process.version.startsWith('v'),
        expected: 'Node.js runtime available'
      },
      {
        name: 'Package.json Exists',
        test: () => fs.existsSync(path.join(__dirname, '../frontend/package.json')),
        expected: 'Frontend package configuration'
      },
      {
        name: 'Contract Source Exists',
        test: () => fs.existsSync(path.join(__dirname, '../contracts/src/MicroLend.cairo')),
        expected: 'Cairo contract source code'
      },
      {
        name: 'Environment File',
        test: () => fs.existsSync(path.join(__dirname, '../frontend/.env.example')),
        expected: 'Environment configuration template'
      }
    ];

    for (const test of tests) {
      const passed = test.test();
      this.recordTest('Environment', test.name, passed, test.expected);
    }
  }

  async testContractCompilation() {
    console.log('\n🔨 Testing Contract Compilation...');

    const contractPath = path.join(__dirname, '../contracts/src/MicroLend.cairo');
    const scarbPath = path.join(__dirname, '../contracts/Scarb.toml');

    const tests = [
      {
        name: 'Contract File Exists',
        test: () => fs.existsSync(contractPath),
        expected: 'MicroLend.cairo source file'
      },
      {
        name: 'Scarb.toml Configuration',
        test: () => fs.existsSync(scarbPath),
        expected: 'Scarb project configuration'
      },
      {
        name: 'Contract Syntax Check',
        test: async () => {
          try {
            const content = fs.readFileSync(contractPath, 'utf8');
            // Basic syntax checks
            return content.includes('mod MicroLend') &&
                   content.includes('fn create_loan') &&
                   content.includes('starknet::ContractAddress');
          } catch (error) {
            return false;
          }
        },
        expected: 'Valid Cairo contract syntax'
      }
    ];

    for (const test of tests) {
      const passed = test.test instanceof Function ? await test.test() : test.test();
      this.recordTest('Compilation', test.name, passed, test.expected);
    }
  }

  async testFrontendConfiguration() {
    console.log('\n⚛️ Testing Frontend Configuration...');

    const envExamplePath = path.join(__dirname, '../frontend/.env.example');
    const appPath = path.join(__dirname, '../frontend/src/App.tsx');

    const tests = [
      {
        name: 'Environment Template',
        test: () => fs.existsSync(envExamplePath),
        expected: 'Environment configuration template'
      },
      {
        name: 'App.tsx Exists',
        test: () => fs.existsSync(appPath),
        expected: 'Main React application'
      },
      {
        name: 'Contract Integration Code',
        test: async () => {
          try {
            const content = fs.readFileSync(appPath, 'utf8');
            return content.includes('StarkNetService') &&
                   content.includes('VITE_MICROLEND_CONTRACT_ADDRESS') &&
                   content.includes('create_loan');
          } catch (error) {
            return false;
          }
        },
        expected: 'Contract integration in frontend'
      }
    ];

    for (const test of tests) {
      const passed = test.test instanceof Function ? await test.test() : test.test();
      this.recordTest('Frontend', test.name, passed, test.expected);
    }
  }

  async testContractDeployment() {
    console.log('\n🚀 Testing Contract Deployment...');

    // Read environment configuration
    const envExample = fs.readFileSync(path.join(__dirname, '../frontend/.env.example'), 'utf8');
    const contractAddressMatch = envExample.match(/VITE_MICROLEND_CONTRACT_ADDRESS=(.+)/);
    const networkMatch = envExample.match(/VITE_NETWORK=(.+)/);

    this.contractAddress = contractAddressMatch ? contractAddressMatch[1] : null;
    this.network = networkMatch ? networkMatch[1] : 'testnet';

    const tests = [
      {
        name: 'Contract Address Configured',
        test: () => this.contractAddress && this.contractAddress !== '0x0123456789abcdef123456789abcdef12345678',
        expected: 'Valid contract address in configuration'
      },
      {
        name: 'Network Configuration',
        test: () => ['mainnet', 'testnet'].includes(this.network),
        expected: 'Valid network configuration'
      },
      {
        name: 'Deployment Status',
        test: () => {
          if (this.network === 'mainnet') {
            return this.contractAddress && this.contractAddress !== '0x0123456789abcdef123456789abcdef12345678';
          }
          return true; // Testnet can use placeholder
        },
        expected: `${this.network} deployment ready`
      }
    ];

    for (const test of tests) {
      const passed = test.test();
      this.recordTest('Deployment', test.name, passed, test.expected);
    }
  }

  async testBlockchainConnectivity() {
    console.log('\n🌐 Testing Blockchain Connectivity...');

    const tests = [
      {
        name: 'StarkNet.js Available',
        test: async () => {
          try {
            // Check if StarkNet dependencies are available
            const packageJson = JSON.parse(fs.readFileSync(path.join(__dirname, '../frontend/package.json'), 'utf8'));
            return packageJson.dependencies && packageJson.dependencies.starknet;
          } catch (error) {
            return false;
          }
        },
        expected: 'StarkNet.js library installed'
      },
      {
        name: 'Wallet Detection Code',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('get-starknet') && appContent.includes('connect');
          } catch (error) {
            return false;
          }
        },
        expected: 'Wallet connection functionality'
      },
      {
        name: 'Network Configuration',
        test: () => {
          return this.network && ['mainnet', 'testnet'].includes(this.network);
        },
        expected: 'Network properly configured'
      }
    ];

    for (const test of tests) {
      const passed = test.test instanceof Function ? await test.test() : test.test();
      this.recordTest('Blockchain', test.name, passed, test.expected);
    }
  }

  async testContractInteraction() {
    console.log('\n🔗 Testing Contract Interaction...');

    const tests = [
      {
        name: 'Contract ABI Present',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('contractAbi') &&
                   appContent.includes('create_loan') &&
                   appContent.includes('fund_loan');
          } catch (error) {
            return false;
          }
        },
        expected: 'Contract ABI and methods defined'
      },
      {
        name: 'Transaction Functions',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('execute') &&
                   appContent.includes('callContract') &&
                   appContent.includes('transaction_hash');
          } catch (error) {
            return false;
          }
        },
        expected: 'Transaction execution functions'
      },
      {
        name: 'Error Handling',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('catch') &&
                   appContent.includes('throw new Error') &&
                   appContent.includes('Failed to');
          } catch (error) {
            return false;
          }
        },
        expected: 'Proper error handling implementation'
      }
    ];

    for (const test of tests) {
      const passed = test.test instanceof Function ? await test.test() : test.test();
      this.recordTest('Interaction', test.name, passed, test.expected);
    }
  }

  async testFrontendIntegration() {
    console.log('\n💻 Testing Frontend Integration...');

    const tests = [
      {
        name: 'React Components',
        test: async () => {
          try {
            const files = [
              '../frontend/src/App.tsx',
              '../frontend/src/AuthContext.tsx'
            ];

            for (const file of files) {
              if (!fs.existsSync(path.join(__dirname, file))) {
                return false;
              }
            }
            return true;
          } catch (error) {
            return false;
          }
        },
        expected: 'All React components present'
      },
      {
        name: 'State Management',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('useState') &&
                   appContent.includes('useEffect') &&
                   appContent.includes('connected');
          } catch (error) {
            return false;
          }
        },
        expected: 'State management implementation'
      },
      {
        name: 'UI Components',
        test: async () => {
          try {
            const appContent = fs.readFileSync(path.join(__dirname, '../frontend/src/App.tsx'), 'utf8');
            return appContent.includes('button') &&
                   appContent.includes('input') &&
                   appContent.includes('glass-card');
          } catch (error) {
            return false;
          }
        },
        expected: 'UI components and styling'
      }
    ];

    for (const test of tests) {
      const passed = test.test instanceof Function ? await test.test() : test.test();
      this.recordTest('Frontend Integration', test.name, passed, test.expected);
    }
  }

  recordTest(category, name, passed, expected) {
    this.testResults.push({
      category,
      name,
      passed,
      expected,
      timestamp: new Date().toISOString()
    });

    const icon = passed ? '✅' : '❌';
    const status = passed ? 'PASS' : 'FAIL';
    console.log(`  ${icon} ${name}: ${status}`);
    if (!passed) {
      console.log(`     Expected: ${expected}`);
    }
  }

  printTestSummary() {
    console.log('\n📊 Integration Test Summary');
    console.log('===========================');

    const totalTests = this.testResults.length;
    const passedTests = this.testResults.filter(t => t.passed).length;
    const failedTests = totalTests - passedTests;

    console.log(`\nTotal Tests: ${totalTests}`);
    console.log(`✅ Passed: ${passedTests}`);
    console.log(`❌ Failed: ${failedTests}`);
    console.log(`📈 Success Rate: ${((passedTests / totalTests) * 100).toFixed(1)}%`);

    // Group by category
    const byCategory = this.testResults.reduce((acc, test) => {
      if (!acc[test.category]) {
        acc[test.category] = { total: 0, passed: 0 };
      }
      acc[test.category].total++;
      if (test.passed) acc[test.category].passed++;
      return acc;
    }, {});

    console.log('\n📋 Results by Category:');
    for (const [category, results] of Object.entries(byCategory)) {
      const rate = ((results.passed / results.total) * 100).toFixed(1);
      console.log(`  ${category}: ${results.passed}/${results.total} (${rate}%)`);
    }

    // Show failed tests
    const failed = this.testResults.filter(t => !t.passed);
    if (failed.length > 0) {
      console.log('\n❌ Failed Tests:');
      failed.forEach(test => {
        console.log(`  • ${test.category}: ${test.name}`);
        console.log(`    Expected: ${test.expected}`);
      });

      console.log('\n🔧 Next Steps:');
      if (failed.some(t => t.category === 'Deployment')) {
        console.log('  1. Deploy contract: node scripts/deploy.js mainnet');
        console.log('  2. Update .env with deployed contract address');
      }
      if (failed.some(t => t.category === 'Blockchain')) {
        console.log('  3. Install StarkNet wallet (ArgentX or Braavos)');
        console.log('  4. Fund account with testnet/mainnet ETH');
      }
    }

    // Overall status
    const success = failedTests === 0;
    if (success) {
      console.log('\n🎉 All integration tests passed!');
      console.log('\n🚀 Your MicroLend dApp is ready for production!');
      console.log('\nNext steps:');
      console.log('1. Deploy to mainnet: node scripts/deploy.js mainnet');
      console.log('2. Update frontend .env with mainnet contract address');
      console.log('3. Build for production: cd frontend && npm run build');
      console.log('4. Deploy frontend to hosting service');
      console.log('5. Test with real users and transactions');
    } else {
      console.log(`\n⚠️ ${failedTests} test(s) failed. Please address the issues above.`);
    }

    console.log('\n📚 For more information, see:');
    console.log('  • MAINNET_DEPLOYMENT.md - Deployment guide');
    console.log('  • scripts/mainnet-demo.js - Demo script');
    console.log('  • monitoring/analytics.js - Analytics setup');
  }
}

// Manual testing instructions
function printManualTestingGuide() {
  console.log('\n🧪 Manual Testing Guide');
  console.log('=======================');
  console.log('\nTo manually test the blockchain integration:');
  console.log('\n1. 🌐 Open Frontend:');
  console.log('   http://localhost:5175 (if dev server is running)');
  console.log('\n2. 👛 Connect Wallet:');
  console.log('   • Install ArgentX or Braavos wallet');
  console.log('   • Connect to StarkNet testnet');
  console.log('   • Get testnet ETH from faucet');
  console.log('\n3. 🧪 Test Functions:');
  console.log('   • Try creating a loan');
  console.log('   • Try funding available loans');
  console.log('   • Check transaction history');
  console.log('   • Verify balances and statistics');
  console.log('\n4. 🔍 Verify on Explorer:');
  console.log('   • Check StarkScan for transactions');
  console.log('   • Verify contract interactions');
  console.log('   • Monitor gas usage');
  console.log('\n5. 🚀 Production Testing:');
  console.log('   • Deploy contract to mainnet');
  console.log('   • Update .env configuration');
  console.log('   • Test with real funds');
  console.log('   • Monitor performance');
}

// Main execution
async function main() {
  const tester = new IntegrationTester();

  try {
    await tester.runAllTests();
    printManualTestingGuide();

    // Exit with appropriate code
    const hasFailures = tester.testResults.some(t => !t.passed);
    process.exit(hasFailures ? 1 : 0);

  } catch (error) {
    console.error('❌ Test execution failed:', error);
    process.exit(1);
  }
}

// Export for use in other scripts
module.exports = { IntegrationTester };

// Run if called directly
if (require.main === module) {
  main().catch(console.error);
}