import { readFileSync, writeFileSync, readdirSync } from 'fs';
import { join } from 'path';

const distDir = './dist';

function fixImports(filePath) {
  let content = readFileSync(filePath, 'utf8');

  // Replace relative imports without .js extension
  content = content.replace(/from\s+['"](\.\/.+?)['"];/g, (match, importPath) => {
    if (!importPath.endsWith('.js')) {
      return match.replace(importPath, importPath + '.js');
    }
    return match;
  });

  writeFileSync(filePath, content, 'utf8');
}

// Fix all .js files in dist directory
const files = readdirSync(distDir).filter(file => file.endsWith('.js'));
files.forEach(file => {
  const filePath = join(distDir, file);
  fixImports(filePath);
  console.log(`Fixed imports in ${file}`);
});
