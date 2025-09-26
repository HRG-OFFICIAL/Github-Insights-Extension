#!/usr/bin/env node

/**
 * Development script for GitHub Insights Dashboard Extension
 * This script helps with development and testing
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 GitHub Insights Dashboard - Development Script');
console.log('================================================');

const extensionRoot = path.join(__dirname, '..');

// Function to run command and handle errors
function runCommand(command, description) {
    console.log(`\n🔨 ${description}...`);
    try {
        execSync(command, { cwd: extensionRoot, stdio: 'inherit' });
        console.log(`✅ ${description} completed successfully`);
    } catch (error) {
        console.error(`❌ ${description} failed:`, error.message);
        process.exit(1);
    }
}

// Function to check if file exists
function fileExists(filePath) {
    return fs.existsSync(path.join(extensionRoot, filePath));
}

// Main development workflow
async function main() {
    console.log('📁 Extension root:', extensionRoot);
    
    // Check if we're in the right directory
    if (!fileExists('package.json')) {
        console.error('❌ Error: package.json not found. Please run this script from the extension root directory.');
        process.exit(1);
    }

    // Read package.json
    const packageJson = JSON.parse(fs.readFileSync(path.join(extensionRoot, 'package.json'), 'utf8'));
    console.log(`📦 Extension: ${packageJson.displayName} v${packageJson.version}`);

    // Install dependencies if node_modules doesn't exist
    if (!fileExists('node_modules')) {
        console.log('\n📦 Installing dependencies...');
        runCommand('npm install', 'Installing dependencies');
    }

    // Compile TypeScript
    runCommand('npx tsc', 'Compiling TypeScript');

    // Check for common issues
    console.log('\n🔍 Checking for common issues...');
    
    // Check if out directory exists and has files
    if (!fileExists('out/extension.js')) {
        console.error('❌ Error: Extension not compiled. Run "npm run compile" first.');
        process.exit(1);
    }

    // Check mock data
    if (!fileExists('fixtures/mock-data.json')) {
        console.error('❌ Error: Mock data not found. Please ensure fixtures/mock-data.json exists.');
        process.exit(1);
    }

    console.log('\n✅ Extension is ready for development!');
    console.log('\n📋 Development commands:');
    console.log('- npm run compile    : Compile TypeScript');
    console.log('- npm run watch      : Watch and compile TypeScript');
    console.log('- npm run package    : Package extension (.vsix)');
    console.log('- F5 in VS Code      : Launch extension in new window');
    
    console.log('\n🎯 Testing workflow:');
    console.log('1. Open VS Code in this directory');
    console.log('2. Press F5 to launch extension');
    console.log('3. In the new window, open a GitHub repository');
    console.log('4. Use Ctrl+Shift+P → "GitHub Insights: Show Dashboard"');
    console.log('5. Or try "GitHub Insights: Test with Public Repository"');
    
    console.log('\n🔧 Available commands in VS Code:');
    console.log('- Show GitHub Insights');
    console.log('- Refresh Insights');
    console.log('- Set GitHub Token');
    console.log('- Test with Public Repository');
    console.log('- Clear Cache');
    console.log('- Export CSV');
    console.log('- Export HTML Report');
}

// Run the main function
main().catch(console.error);