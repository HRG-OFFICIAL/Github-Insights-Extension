#!/usr/bin/env node

/**
 * Extension Build Script for GitHub Insights Dashboard
 * This script builds and packages the extension for distribution with comprehensive validation
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('📦 Building GitHub Insights Dashboard Extension...');
console.log('================================================');

const extensionRoot = path.join(__dirname, '..');
let buildErrors = [];
let buildWarnings = [];

function logError(message) {
    buildErrors.push(message);
    console.error(`❌ ${message}`);
}

function logWarning(message) {
    buildWarnings.push(message);
    console.warn(`⚠️  ${message}`);
}

function logSuccess(message) {
    console.log(`✅ ${message}`);
}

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
                throw error;
            }
        }
    }
}

function validatePreBuild() {
    console.log('\n🔍 Pre-build validation...');
    
    // Check if package.json exists
    const packageJsonPath = path.join(extensionRoot, 'package.json');
    if (!fs.existsSync(packageJsonPath)) {
        throw new Error('package.json not found');
    }
    
    // Validate package.json
    const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));
    if (!packageJson.name || !packageJson.version) {
        throw new Error('package.json missing required fields (name, version)');
    }
    
    logSuccess(`Extension: ${packageJson.displayName || packageJson.name} v${packageJson.version}`);
    
    // Check if source files exist
    const requiredFiles = [
        'src/extension.ts',
        'tsconfig.json'
    ];
    
    requiredFiles.forEach(file => {
        if (!fs.existsSync(path.join(extensionRoot, file))) {
            throw new Error(`Required file missing: ${file}`);
        }
    });
    
    logSuccess('Pre-build validation passed');
    return packageJson;
}

function checkVSCE() {
    console.log('\n🔍 Checking VSCE availability...');
    try {
        execSync('vsce --version', { stdio: 'pipe', cwd: extensionRoot });
        logSuccess('VSCE is available');
    } catch (error) {
        logWarning('VSCE not found globally, trying npx...');
        try {
            execSync('npx vsce --version', { stdio: 'pipe', cwd: extensionRoot });
            logSuccess('VSCE available via npx');
            return 'npx vsce';
        } catch (npxError) {
            throw new Error('VSCE not available. Install with: npm install -g vsce');
        }
    }
    return 'vsce';
}

async function main() {
    try {
        // Pre-build validation
        const packageJson = validatePreBuild();
        
        // Check VSCE
        const vsceCommand = checkVSCE();
        
        // Clean previous builds
        console.log('\n🧹 Cleaning previous builds...');
        const outDir = path.join(extensionRoot, 'out');
        const distDir = path.join(extensionRoot, 'dist');
        
        if (fs.existsSync(outDir)) {
            fs.rmSync(outDir, { recursive: true, force: true });
            logSuccess('Cleaned out directory');
        }
        
        // Run clean script if available
        try {
            runCommand('npm run clean', 'Running clean script', { optional: true });
        } catch (error) {
            // Clean script might not exist, that's okay
        }
        
        // Install dependencies
        console.log('\n📦 Ensuring dependencies are installed...');
        if (!fs.existsSync(path.join(extensionRoot, 'node_modules'))) {
            runCommand('npm install', 'Installing dependencies');
        } else {
            logSuccess('Dependencies already installed');
        }
        
        // TypeScript compilation
        runCommand('npm run compile', 'Compiling TypeScript');
        
        // Verify compilation output
        const extensionJsPath = path.join(extensionRoot, 'out', 'extension.js');
        if (!fs.existsSync(extensionJsPath)) {
            throw new Error('Compilation failed - extension.js not found in out directory');
        }
        
        const compiledSize = fs.statSync(extensionJsPath).size;
        if (compiledSize < 1000) {
            logWarning('Compiled extension.js seems unusually small');
        } else {
            logSuccess(`Compilation successful (${(compiledSize / 1024).toFixed(2)} KB)`);
        }
        
        // Create dist directory
        if (!fs.existsSync(distDir)) {
            fs.mkdirSync(distDir, { recursive: true });
            logSuccess('Created dist directory');
        }
        
        // Package extension
        console.log('\n📦 Packaging extension...');
        runCommand(`${vsceCommand} package --out dist/`, 'Creating VSIX package');
        
        // Verify package creation
        const vsixFiles = fs.readdirSync(distDir).filter(file => file.endsWith('.vsix'));
        
        if (vsixFiles.length === 0) {
            throw new Error('No .vsix file found after packaging');
        }
        
        const vsixFile = vsixFiles[0];
        const vsixPath = path.join(distDir, vsixFile);
        const stats = fs.statSync(vsixPath);
        const fileSizeKB = (stats.size / 1024).toFixed(2);
        const fileSizeMB = (stats.size / (1024 * 1024)).toFixed(2);
        
        // Validate package size
        if (stats.size < 10000) {
            logWarning('Package seems unusually small - may be incomplete');
        } else if (stats.size > 50 * 1024 * 1024) {
            logWarning('Package is quite large (>50MB) - consider excluding unnecessary files');
        }
        
        logSuccess(`Extension packaged successfully: ${vsixFile}`);
        console.log(`📊 Package size: ${fileSizeKB} KB (${fileSizeMB} MB)`);
        
        // Build summary
        console.log('\n📊 Build Summary');
        console.log('================');
        console.log(`📦 Package: ${vsixFile}`);
        console.log(`📁 Location: ${vsixPath}`);
        console.log(`📏 Size: ${fileSizeKB} KB`);
        console.log(`🏷️  Version: ${packageJson.version}`);
        
        if (buildWarnings.length > 0) {
            console.log(`\n⚠️  ${buildWarnings.length} warning(s):`);
            buildWarnings.forEach(warning => console.log(`   • ${warning}`));
        }
        
        console.log('\n📋 Installation instructions:');
        console.log('1. Open VS Code');
        console.log('2. Go to Extensions (Ctrl+Shift+X)');
        console.log('3. Click "..." menu → "Install from VSIX"');
        console.log(`4. Select: ${vsixPath}`);
        
        console.log('\n🎉 Build completed successfully!');
        
    } catch (error) {
        console.log(`\n❌ Build failed: ${error.message}`);
        
        if (buildErrors.length > 0) {
            console.log('\nBuild errors:');
            buildErrors.forEach(error => console.log(`   • ${error}`));
        }
        
        console.log('\n🔧 Troubleshooting tips:');
        console.log('- Ensure all dependencies are installed: npm install');
        console.log('- Check TypeScript compilation: npm run compile');
        console.log('- Verify VSCE is installed: npm install -g vsce');
        console.log('- Run validation script: node tests/validate-setup.js');
        
        process.exit(1);
    }
}

// Run the main function
main().catch(console.error);
