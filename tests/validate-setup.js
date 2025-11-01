#!/usr/bin/env node

/**
 * Setup Validation Script for GitHub Insights Dashboard Extension
 * This script validates the development environment and project setup
 */

const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

console.log('🚀 GitHub Insights Dashboard - Setup Validation');
console.log('===============================================');

const extensionRoot = path.join(__dirname, '..');
let validationErrors = [];
let validationWarnings = [];

// Enhanced error handling and logging
function logError(message) {
    validationErrors.push(message);
    console.error(`❌ ${message}`);
}

function logWarning(message) {
    validationWarnings.push(message);
    console.warn(`⚠️  ${message}`);
}

function logSuccess(message) {
    console.log(`✅ ${message}`);
}

// Function to run command with better error handling
function runCommand(command, description, options = {}) {
    console.log(`\n🔨 ${description}...`);
    try {
        const result = execSync(command, { 
            cwd: extensionRoot, 
            stdio: options.silent ? 'pipe' : 'inherit',
            encoding: 'utf8'
        });
        logSuccess(`${description} completed successfully`);
        return result;
    } catch (error) {
        if (options.optional) {
            logWarning(`${description} failed (optional): ${error.message}`);
            return null;
        } else {
            logError(`${description} failed: ${error.message}`);
            if (!options.continueOnError) {
                process.exit(1);
            }
        }
    }
}

// Function to check if file exists with size validation
function fileExists(filePath, minSize = 0) {
    const fullPath = path.join(extensionRoot, filePath);
    if (!fs.existsSync(fullPath)) {
        return false;
    }
    if (minSize > 0) {
        const stats = fs.statSync(fullPath);
        return stats.size >= minSize;
    }
    return true;
}

// Check Node.js version
function checkNodeVersion() {
    console.log('\n🔍 Checking Node.js version...');
    const nodeVersion = process.version;
    const majorVersion = parseInt(nodeVersion.slice(1).split('.')[0]);
    
    if (majorVersion >= 16) {
        logSuccess(`Node.js version: ${nodeVersion} (✓ >= 16.0.0)`);
    } else {
        logError(`Node.js version: ${nodeVersion} (requires >= 16.0.0)`);
    }
}

// Check npm version
function checkNpmVersion() {
    console.log('\n🔍 Checking npm version...');
    try {
        const npmVersion = execSync('npm --version', { encoding: 'utf8' }).trim();
        logSuccess(`npm version: ${npmVersion}`);
    } catch (error) {
        logError('npm not found or not working properly');
    }
}

// Validate package.json structure
function validatePackageJson(packageJson) {
    console.log('\n🔍 Validating package.json structure...');
    
    const requiredFields = ['name', 'version', 'engines', 'main', 'contributes'];
    const missingFields = requiredFields.filter(field => !packageJson[field]);
    
    if (missingFields.length > 0) {
        logError(`Missing required fields in package.json: ${missingFields.join(', ')}`);
    } else {
        logSuccess('package.json structure is valid');
    }
    
    // Check VS Code engine version
    if (packageJson.engines && packageJson.engines.vscode) {
        logSuccess(`VS Code engine requirement: ${packageJson.engines.vscode}`);
    } else {
        logWarning('No VS Code engine version specified');
    }
}

// Main validation workflow
async function main() {
    console.log('📁 Extension root:', extensionRoot);
    
    // Check if we're in the right directory
    if (!fileExists('package.json')) {
        logError('package.json not found. Please run this script from the extension root directory.');
        process.exit(1);
    }

    // Read and validate package.json
    let packageJson;
    try {
        packageJson = JSON.parse(fs.readFileSync(path.join(extensionRoot, 'package.json'), 'utf8'));
        console.log(`📦 Extension: ${packageJson.displayName || packageJson.name} v${packageJson.version}`);
        validatePackageJson(packageJson);
    } catch (error) {
        logError(`Failed to read package.json: ${error.message}`);
        process.exit(1);
    }

    // Check system requirements
    checkNodeVersion();
    checkNpmVersion();

    // Check essential files
    console.log('\n🔍 Checking essential files...');
    const essentialFiles = [
        { path: 'tsconfig.json', minSize: 50 },
        { path: 'src/extension.ts', minSize: 100 },
        { path: 'fixtures/mock-data.json', minSize: 500 },
        { path: 'README.md', minSize: 1000 }
    ];

    essentialFiles.forEach(({ path: filePath, minSize }) => {
        if (fileExists(filePath, minSize)) {
            logSuccess(`${filePath} exists and has valid content`);
        } else {
            logError(`${filePath} is missing or too small`);
        }
    });

    // Install dependencies if needed
    if (!fileExists('node_modules')) {
        console.log('\n📦 Installing dependencies...');
        runCommand('npm install', 'Installing dependencies');
    } else {
        logSuccess('Dependencies already installed');
    }

    // Check for security vulnerabilities
    console.log('\n🔒 Checking for security vulnerabilities...');
    runCommand('npm audit --audit-level=high', 'Security audit', { optional: true, continueOnError: true });

    // Compile TypeScript
    console.log('\n🔨 Compiling TypeScript...');
    runCommand('npx tsc --noEmit', 'TypeScript type checking');
    runCommand('npm run compile', 'TypeScript compilation', { optional: true });

    // Check compiled output
    console.log('\n🔍 Checking compiled output...');
    if (fileExists('out/extension.js', 100)) {
        logSuccess('Extension compiled successfully');
    } else {
        logWarning('Extension not compiled or compilation output missing');
    }

    // Validate mock data structure
    console.log('\n🎭 Validating mock data...');
    try {
        const mockDataPath = path.join(extensionRoot, 'fixtures/mock-data.json');
        const mockData = JSON.parse(fs.readFileSync(mockDataPath, 'utf8'));
        
        const requiredFields = ['repository', 'commits', 'contributors', 'issues'];
        const missingFields = requiredFields.filter(field => !mockData[field]);
        
        if (missingFields.length === 0) {
            logSuccess('Mock data structure is valid');
        } else {
            logWarning(`Mock data missing fields: ${missingFields.join(', ')}`);
        }
    } catch (error) {
        logError(`Failed to validate mock data: ${error.message}`);
    }

    // Final validation summary
    console.log('\n📊 Validation Summary');
    console.log('====================');
    
    if (validationErrors.length === 0) {
        logSuccess('All critical validations passed!');
        
        if (validationWarnings.length > 0) {
            console.log(`\n⚠️  ${validationWarnings.length} warning(s):`);
            validationWarnings.forEach(warning => console.log(`   • ${warning}`));
        }
        
        console.log('\n📋 Available commands:');
        console.log('- npm run compile    : Compile TypeScript');
        console.log('- npm run watch      : Watch and compile TypeScript');
        console.log('- npm run package    : Package extension (.vsix)');
        console.log('- F5 in VS Code      : Launch extension in new window');
        
        console.log('\n🎯 Demo workflow for interviewers:');
        console.log('1. Open VS Code in this directory');
        console.log('2. Press F5 to launch extension in development mode');
        console.log('3. In the new window, open any GitHub repository');
        console.log('4. Use Ctrl+Shift+P → "GitHub Insights: Show Dashboard"');
        console.log('5. Or try "GitHub Insights: Test with Public Repository"');
        
        console.log('\n🔧 Extension features to demonstrate:');
        console.log('- Repository analytics and metrics');
        console.log('- Interactive charts and visualizations');
        console.log('- Contributor analysis and statistics');
        console.log('- Export functionality (CSV, HTML, PDF)');
        console.log('- GitHub API integration with rate limiting');
        
    } else {
        console.log(`\n❌ ${validationErrors.length} critical error(s) found:`);
        validationErrors.forEach(error => console.log(`   • ${error}`));
        console.log('\nPlease fix these errors before proceeding.');
        process.exit(1);
    }
}

// Run the main function
main().catch(console.error);