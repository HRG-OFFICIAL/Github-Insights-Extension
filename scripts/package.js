const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('📦 Packaging GitHub Insights Dashboard...');

try {
  // Clean and build
  console.log('🧹 Cleaning...');
  execSync('npm run clean', { stdio: 'inherit' });
  
  console.log('🔨 Building...');
  execSync('npm run compile', { stdio: 'inherit' });
  
  // Package
  console.log('📦 Packaging...');
  execSync('vsce package', { stdio: 'pipe' });
  
  // Create dist directory if it doesn't exist
  const distDir = path.join(__dirname, '..', 'dist');
  if (!fs.existsSync(distDir)) {
    fs.mkdirSync(distDir, { recursive: true });
  }
  
  // Move .vsix file to dist
  const vsixFiles = fs.readdirSync(__dirname + '/..').filter(file => file.endsWith('.vsix'));
  
  if (vsixFiles.length > 0) {
    const vsixFile = vsixFiles[0];
    const sourcePath = path.join(__dirname, '..', vsixFile);
    const destPath = path.join(distDir, vsixFile);
    
    // Get file size
    const stats = fs.statSync(sourcePath);
    const fileSizeKB = (stats.size / 1024).toFixed(2);
    
    fs.renameSync(sourcePath, destPath);
    console.log(`✅ Moved ${vsixFile} to dist/`);
    console.log(`📦 Packaged: ${destPath} (${vsixFiles.length} files, ${fileSizeKB} KB)`);
  } else {
    console.log('❌ No .vsix file found');
  }
  
  console.log('🎉 Packaging complete!');
  
} catch (error) {
  console.error('❌ Packaging failed:', error.message);
  process.exit(1);
}
