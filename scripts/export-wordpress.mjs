import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const pluginDistDir = path.join(rootDir, 'wordpress', 'medi-souq-plugin', 'dist');
const htmlExportDir = path.join(rootDir, 'wordpress', 'medi-souq-html');

if (!fs.existsSync(distDir)) {
  console.error('dist/ directory not found. Run "npm run build" first.');
  process.exit(1);
}

fs.rmSync(pluginDistDir, { recursive: true, force: true });
fs.mkdirSync(pluginDistDir, { recursive: true });
fs.cpSync(distDir, pluginDistDir, { recursive: true, force: true });

fs.rmSync(htmlExportDir, { recursive: true, force: true });
fs.mkdirSync(htmlExportDir, { recursive: true });
fs.cpSync(distDir, htmlExportDir, { recursive: true, force: true });

console.log('WordPress plugin bundle exported to: wordpress/medi-souq-plugin/dist');
console.log('Standard HTML5 bundle exported to: wordpress/medi-souq-html');
