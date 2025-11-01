#!/usr/bin/env node

/**
 * Extension Verification Script for GitHub Insights Dashboard
 * This script performs comprehensive verification of extension integrity and functionality
 */

const fs = require("fs");
const path = require("path");
const { execSync } = require("child_process");

console.log("🚀 GitHub Insights Dashboard - Extension Verification");
console.log("====================================================");

const extensionRoot = path.join(__dirname, "..");
let verificationErrors = [];
let verificationWarnings = [];

function logError(message) {
    verificationErrors.push(message);
    console.error(`❌ ${message}`);
}

function logWarning(message) {
    verificationWarnings.push(message);
    console.warn(`⚠️  ${message}`);
}

function logSuccess(message) {
    console.log(`✅ ${message}`);
}

function runCommand(command, description, options = {}) {
    try {
        const result = execSync(command, { 
            cwd: extensionRoot, 
            stdio: options.silent ? 'pipe' : 'inherit',
            encoding: 'utf8'
        });
        if (!options.silent) {
            logSuccess(`${description} completed successfully`);
        }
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

// Check if we're in a VS Code extension directory
const packageJsonPath = path.join(extensionRoot, "package.json");
if (!fs.existsSync(packageJsonPath)) {
    logError("package.json not found. Please run this script from the extension root directory.");
    process.exit(1);
}

// Read and validate package.json
let packageJson;
try {
    packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));
    console.log(`📦 Extension: ${packageJson.displayName || packageJson.name}`);
    console.log(`📋 Version: ${packageJson.version}`);
    console.log(`🔧 Publisher: ${packageJson.publisher || 'Not specified'}`);
} catch (error) {
    logError(`Failed to read package.json: ${error.message}`);
    process.exit(1);
}

// Validate package.json structure
function validatePackageStructure() {
    console.log("\n🔍 Validating package.json structure...");
    
    const requiredFields = ['name', 'version', 'engines', 'main', 'contributes'];
    const missingFields = requiredFields.filter(field => !packageJson[field]);
    
    if (missingFields.length > 0) {
        logError(`Missing required fields in package.json: ${missingFields.join(', ')}`);
    } else {
        logSuccess('package.json structure is valid');
    }
    
    // Check activation events
    if (packageJson.activationEvents && packageJson.activationEvents.length > 0) {
        logSuccess(`Activation events: ${packageJson.activationEvents.join(', ')}`);
    } else {
        logWarning('No activation events specified');
    }
    
    // Check contributes section
    if (packageJson.contributes) {
        const contributeKeys = Object.keys(packageJson.contributes);
        logSuccess(`Contributes: ${contributeKeys.join(', ')}`);
    }
}

// Check for required files with size validation
function checkRequiredFiles() {
    console.log("\n📁 Checking required files...");
    
    const requiredFiles = [
        { path: "src/extension.ts", minSize: 500, critical: true },
        { path: "src/github-api.ts", minSize: 1000, critical: true },
        { path: "src/cache-manager.ts", minSize: 500, critical: true },
        { path: "src/data-processor.ts", minSize: 500, critical: true },
        { path: "src/export-manager.ts", minSize: 500, critical: true },
        { path: "src/dashboard.ts", minSize: 1000, critical: true },
        { path: "src/http-client.ts", minSize: 300, critical: true },
        { path: "src/chart-manager.ts", minSize: 500, critical: true },
        { path: "fixtures/mock-data.json", minSize: 1000, critical: true },
        { path: "tsconfig.json", minSize: 100, critical: true },
        { path: "README.md", minSize: 1000, critical: false }
    ];

    requiredFiles.forEach(({ path: filePath, minSize, critical }) => {
        const fullPath = path.join(extensionRoot, filePath);
        
        if (!fs.existsSync(fullPath)) {
            if (critical) {
                logError(`${filePath} - MISSING (critical)`);
            } else {
                logWarning(`${filePath} - MISSING (optional)`);
            }
        } else {
            const stats = fs.statSync(fullPath);
            if (stats.size < minSize) {
                logWarning(`${filePath} - exists but seems too small (${stats.size} bytes)`);
            } else {
                logSuccess(`${filePath} - OK (${(stats.size / 1024).toFixed(2)} KB)`);
            }
        }
    });
}

// Check TypeScript compilation
function checkTypeScriptCompilation() {
    console.log("\n🔨 Checking TypeScript compilation...");
    
    try {
        runCommand("npx tsc --noEmit", "TypeScript type checking", { silent: true });
        logSuccess("TypeScript compilation successful");
    } catch (error) {
        logError("TypeScript compilation failed");
        console.log(error.stdout?.toString() || error.message);
        return false;
    }
    return true;
}

// Check compiled output
function checkCompiledOutput() {
    console.log("\n🔍 Checking compiled output...");
    
    const outDir = path.join(extensionRoot, "out");
    const extensionJs = path.join(outDir, "extension.js");
    
    if (!fs.existsSync(outDir)) {
        logWarning("Output directory 'out' does not exist - run 'npm run compile'");
        return false;
    }
    
    if (!fs.existsSync(extensionJs)) {
        logWarning("Compiled extension.js not found - run 'npm run compile'");
        return false;
    }
    
    const stats = fs.statSync(extensionJs);
    if (stats.size < 1000) {
        logWarning("Compiled extension.js seems unusually small");
    } else {
        logSuccess(`Compiled extension.js exists (${(stats.size / 1024).toFixed(2)} KB)`);
    }
    
    return true;
}

// Validate mock data structure
function validateMockData() {
    console.log("\n🎭 Validating mock data...");
    
    const mockDataPath = path.join(extensionRoot, "fixtures", "mock-data.json");
    
    if (!fs.existsSync(mockDataPath)) {
        logError("Mock data file not found");
        return false;
    }
    
    try {
        const mockData = JSON.parse(fs.readFileSync(mockDataPath, "utf8"));
        
        const requiredMockFields = [
            "repository",
            "commits", 
            "contributors",
            "issues",
            "pullRequests",
            "commitFrequency",
            "issueStats",
            "prStats",
            "contributorStats",
        ];

        const missingFields = requiredMockFields.filter(field => !mockData[field]);
        
        if (missingFields.length === 0) {
            logSuccess("Mock data structure is complete");
            
            // Validate data quality
            if (mockData.commits && Array.isArray(mockData.commits) && mockData.commits.length > 0) {
                logSuccess(`Mock data contains ${mockData.commits.length} commits`);
            } else {
                logWarning("Mock data commits array is empty or invalid");
            }
            
            if (mockData.contributors && Array.isArray(mockData.contributors) && mockData.contributors.length > 0) {
                logSuccess(`Mock data contains ${mockData.contributors.length} contributors`);
            } else {
                logWarning("Mock data contributors array is empty or invalid");
            }
            
        } else {
            logError(`Mock data missing required fields: ${missingFields.join(', ')}`);
            return false;
        }
        
    } catch (error) {
        logError(`Failed to parse mock data: ${error.message}`);
        return false;
    }
    
    return true;
}

// Check dependencies
function checkDependencies() {
    console.log("\n📦 Checking dependencies...");
    
    const nodeModulesPath = path.join(extensionRoot, "node_modules");
    if (!fs.existsSync(nodeModulesPath)) {
        logError("node_modules directory not found - run 'npm install'");
        return false;
    }
    
    // Check for critical dependencies (VS Code extensions use @types/vscode, not vscode)
    const criticalDeps = ['@types/vscode', 'typescript'];
    const packageLockPath = path.join(extensionRoot, "package-lock.json");
    
    if (fs.existsSync(packageLockPath)) {
        logSuccess("package-lock.json exists");
    } else {
        logWarning("package-lock.json not found");
    }
    
    criticalDeps.forEach(dep => {
        const depPath = path.join(nodeModulesPath, dep);
        if (fs.existsSync(depPath)) {
            logSuccess(`Dependency '${dep}' is installed`);
        } else {
            logWarning(`Development dependency '${dep}' is missing`);
        }
    });
    
    return true;
}

// Main verification function
function main() {
    try {
        // Run all verification checks
        validatePackageStructure();
        checkRequiredFiles();
        checkDependencies();
        const tsCompiled = checkTypeScriptCompilation();
        const outputExists = checkCompiledOutput();
        const mockDataValid = validateMockData();
        
        // Final verification summary
        console.log('\n📊 Verification Summary');
        console.log('======================');
        
        if (verificationErrors.length === 0) {
            logSuccess('All critical verifications passed!');
            
            if (verificationWarnings.length > 0) {
                console.log(`\n⚠️  ${verificationWarnings.length} warning(s):`);
                verificationWarnings.forEach(warning => console.log(`   • ${warning}`));
                console.log('\nThese warnings should be addressed but won\'t prevent demonstration.');
            }
            
            console.log("\n🎉 Extension is ready for demonstration!");
            console.log("\n📋 Demo instructions for interviewers:");
            console.log("1. Open VS Code in this directory");
            console.log("2. Press F5 to launch the extension in development mode");
            console.log('3. Use Ctrl+Shift+P and search for "GitHub Insights"');
            console.log('4. Try "Show GitHub Insights" command on any GitHub repository');
            console.log('5. Test with "Test with Public Repository" for mock data demo');

            console.log("\n🔧 Key features to demonstrate:");
            console.log("- Repository analytics dashboard with real-time data");
            console.log("- Interactive charts and visualizations using Chart.js");
            console.log("- Comprehensive contributor and commit analysis");
            console.log("- Multi-format export capabilities (CSV, HTML, PDF)");
            console.log("- GitHub API integration with intelligent rate limiting");
            console.log("- Professional report generation with branding");
            
            if (!tsCompiled || !outputExists) {
                console.log("\n⚠️  Note: Run 'npm run compile' before demonstration");
            }
            
        } else {
            console.log(`\n❌ ${verificationErrors.length} critical error(s) found:`);
            verificationErrors.forEach(error => console.log(`   • ${error}`));
            
            console.log('\n🔧 Recommended fixes:');
            console.log('- Run: node tests/validate-setup.js');
            console.log('- Run: npm install');
            console.log('- Run: npm run compile');
            console.log('- Check all source files are present');
            
            console.log('\nPlease fix these errors before demonstration.');
            process.exit(1);
        }
        
    } catch (error) {
        logError(`Verification failed: ${error.message}`);
        process.exit(1);
    }
}

// Run the main verification
main();
