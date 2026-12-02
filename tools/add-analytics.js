#!/usr/bin/env node

/**
 * Script to add Vercel Web Analytics to all HTML files
 * This script injects the analytics script tag before the closing </body> tag
 */

const fs = require('fs');
const path = require('path');

// The analytics script tag to inject
const ANALYTICS_SCRIPT = `<script>window.va = window.va || function () { (window.vaq = window.vaq || []).push(arguments); };</script>
<script defer src="/_vercel/insights/script.js"></script>`;

// Pattern to match the closing body tag
const BODY_TAG_PATTERN = /<\/body>/i;

/**
 * Find all HTML files recursively
 * @param {string} dir - Directory to search
 * @param {string[]} fileList - Accumulated list of files
 * @returns {string[]} List of HTML file paths
 */
function findHTMLFiles(dir, fileList = []) {
  const files = fs.readdirSync(dir);
  
  files.forEach(file => {
    const filePath = path.join(dir, file);
    const stat = fs.statSync(filePath);
    
    if (stat.isDirectory()) {
      findHTMLFiles(filePath, fileList);
    } else if (file.endsWith('.html')) {
      fileList.push(filePath);
    }
  });
  
  return fileList;
}

/**
 * Process a single HTML file
 * @param {string} filePath - Path to the HTML file
 */
function processHTMLFile(filePath) {
  try {
    let content = fs.readFileSync(filePath, 'utf8');
    
    // Check if analytics is already added
    if (content.includes('/_vercel/insights/script.js')) {
      console.log(`⏭️  Skipping ${filePath} (already has analytics)`);
      return false;
    }
    
    // Check if file has a closing body tag
    if (!BODY_TAG_PATTERN.test(content)) {
      console.log(`⚠️  Warning: ${filePath} has no closing </body> tag`);
      return false;
    }
    
    // Inject the analytics script before the closing body tag
    content = content.replace(BODY_TAG_PATTERN, `${ANALYTICS_SCRIPT}\n</body>`);
    
    // Write the updated content back to the file
    fs.writeFileSync(filePath, content, 'utf8');
    console.log(`✅ Updated ${filePath}`);
    return true;
  } catch (error) {
    console.error(`❌ Error processing ${filePath}:`, error.message);
    return false;
  }
}

/**
 * Main function
 */
function main() {
  console.log('🚀 Adding Vercel Web Analytics to HTML files...\n');
  
  // Find all HTML files in the public directory
  const htmlFiles = findHTMLFiles('public');
  
  if (htmlFiles.length === 0) {
    console.log('No HTML files found in the public directory.');
    return;
  }
  
  console.log(`Found ${htmlFiles.length} HTML files\n`);
  
  let updatedCount = 0;
  
  for (const file of htmlFiles) {
    if (processHTMLFile(file)) {
      updatedCount++;
    }
  }
  
  console.log(`\n✨ Done! Updated ${updatedCount} out of ${htmlFiles.length} files.`);
}

// Run the script
try {
  main();
} catch (error) {
  console.error('Fatal error:', error);
  process.exit(1);
}
