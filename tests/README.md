# Test & Validation Scripts

This directory contains robust scripts to validate, build, and verify the GitHub Insights Dashboard extension with comprehensive error handling and detailed reporting.

## Scripts Overview

### `validate-setup.js` - Development Environment Validation
Performs comprehensive validation of the development environment and project setup.

**Features:**
- Node.js and npm version checking
- Package.json structure validation
- Essential file existence and size verification
- Dependency installation with security audit
- TypeScript compilation validation
- Mock data structure verification
- Detailed error reporting and troubleshooting guidance

```bash
node tests/validate-setup.js
```

### `build-extension.js` - Production Build & Packaging
Builds and packages the extension for distribution with extensive validation.

**Features:**
- Pre-build validation checks
- VSCE availability verification
- Clean build process with size validation
- Automatic dist directory management
- Package integrity verification
- Detailed build summary and installation instructions

```bash
node tests/build-extension.js
```

### `verify-extension.js` - Extension Integrity Verification
Comprehensive verification of extension integrity and functionality before demonstration.

**Features:**
- Package.json structure and activation events validation
- Source file existence and size verification
- TypeScript compilation checking
- Compiled output validation
- Dependency verification
- Mock data structure and quality validation
- Detailed verification summary with actionable recommendations

```bash
node tests/verify-extension.js
```

## Recommended Workflow

### For Development Setup
```bash
# 1. Validate environment and setup
node tests/validate-setup.js

# 2. If issues found, follow the provided recommendations
npm install
npm run compile

# 3. Verify everything is working
node tests/verify-extension.js
```

### For Production Build
```bash
# 1. Ensure everything is verified
node tests/verify-extension.js

# 2. Build and package
node tests/build-extension.js

# 3. The .vsix file will be in the dist/ directory
```

### For Demo/Interview Preparation
```bash
# Quick validation before demonstration
node tests/verify-extension.js

# If all checks pass:
# 1. Open VS Code in project root
# 2. Press F5 to launch extension in development mode
# 3. Use Ctrl+Shift+P → "GitHub Insights: Show Dashboard"
# 4. Or try "GitHub Insights: Test with Public Repository" for mock data
```

## Error Handling & Troubleshooting

All scripts provide:
- **Detailed error messages** with specific failure reasons
- **Actionable recommendations** for fixing issues
- **Warning vs. critical error** distinction
- **Comprehensive validation summaries**
- **Troubleshooting guidance** for common issues

## For Interviewers

These scripts demonstrate professional development practices:
- **Robust validation** - Comprehensive checks before deployment
- **Error handling** - Graceful failure with helpful messages
- **Automation** - Streamlined build and validation processes
- **Documentation** - Clear instructions and troubleshooting guides

The extension showcases:
- GitHub API integration with rate limiting
- Interactive data visualizations using Chart.js
- Professional report generation (HTML/PDF/CSV)
- TypeScript development with proper tooling
- VS Code extension development best practices