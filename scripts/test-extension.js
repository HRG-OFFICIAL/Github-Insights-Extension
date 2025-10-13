#!/usr/bin/env node

/**
 * Test script for GitHub Insights Dashboard Extension
 * This script helps test the extension in mock mode
 */

const fs = require("fs");
const path = require("path");

console.log("🚀 GitHub Insights Dashboard - Test Script");
console.log("==========================================");

// Check if we're in a VS Code extension directory
const packageJsonPath = path.join(__dirname, "..", "package.json");
if (!fs.existsSync(packageJsonPath)) {
  console.error(
    "❌ Error: package.json not found. Please run this script from the extension root directory."
  );
  process.exit(1);
}

// Read package.json
const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, "utf8"));

console.log(`📦 Extension: ${packageJson.displayName}`);
console.log(`📋 Version: ${packageJson.version}`);
console.log(`🔧 Publisher: ${packageJson.publisher}`);

// Check for required files
const requiredFiles = [
  "src/extension.ts",
  "src/github-api.ts",
  "src/cache-manager.ts",
  "src/data-processor.ts",
  "src/export-manager.ts",
  "src/dashboard.ts",
  "src/http-client.ts",
  "src/chart-manager.ts",
  "fixtures/mock-data.json",
];

console.log("\n📁 Checking required files...");
let allFilesExist = true;

requiredFiles.forEach((file) => {
  const filePath = path.join(__dirname, "..", file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file}`);
  } else {
    console.log(`❌ ${file} - MISSING`);
    allFilesExist = false;
  }
});

if (!allFilesExist) {
  console.error(
    "\n❌ Some required files are missing. Please ensure all source files are present."
  );
  process.exit(1);
}

// Check TypeScript compilation
console.log("\n🔨 Checking TypeScript compilation...");
const { execSync } = require("child_process");

try {
  execSync("npx tsc --noEmit", {
    cwd: path.join(__dirname, ".."),
    stdio: "pipe",
  });
  console.log("✅ TypeScript compilation successful");
} catch (error) {
  console.log("❌ TypeScript compilation failed:");
  console.log(error.stdout?.toString() || error.message);
  process.exit(1);
}

// Check mock data
console.log("\n🎭 Checking mock data...");
const mockDataPath = path.join(__dirname, "..", "fixtures", "mock-data.json");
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

let mockDataValid = true;
requiredMockFields.forEach((field) => {
  if (mockData[field]) {
    console.log(`✅ Mock data has ${field}`);
  } else {
    console.log(`❌ Mock data missing ${field}`);
    mockDataValid = false;
  }
});

if (!mockDataValid) {
  console.error(
    "\n❌ Mock data is incomplete. Please check fixtures/mock-data.json"
  );
  process.exit(1);
}

console.log("\n🎉 All checks passed! Extension is ready for testing.");
console.log("\n📋 Next steps:");
console.log("1. Open VS Code in this directory");
console.log("2. Press F5 to launch the extension in a new window");
console.log('3. Use Ctrl+Shift+P and search for "GitHub Insights"');
console.log('4. Try "Show GitHub Insights" command');
console.log('5. Test with "Test with Public Repository" command');

console.log("\n🔧 Available commands:");
console.log("- Show GitHub Insights");
console.log("- Refresh Insights");
console.log("- Set GitHub Token");
console.log("- Test with Public Repository");
console.log("- Clear Cache");
console.log("- Export CSV");
console.log("- Export HTML Report");
console.log("- Export JSON");
console.log("- Show Token Status");
console.log("- Clear GitHub Token");
