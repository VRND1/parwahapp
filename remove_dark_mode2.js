const fs = require('fs');
const path = require('path');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // Strip out remaining boolean variables or logic using isDark or resolvedTheme

    // For JSX ternary strings e.g. `return isDark ? 'dark-classes' : 'light-classes'`
    content = content.replace(/isDark\s*\?\s*['"](.*?)['"]\s*:\s*(['"](.*?)['"])/g, '$2');

    // For components or object structures where isDark is passed, just strip it or default to false
    content = content.replace(/,\s*isDark(:\s*boolean)?/g, '');
    content = content.replace(/isDark=\{.*?\}\s*/g, '');
    content = content.replace(/isDark\s*\?\s*(.*?)\s*:\s*(.*?)(?=\s*[,\}\)])/g, '$2');
    content = content.replace(/resolvedTheme === ['"]dark['"]/g, 'false');

    // Strip `setTheme` mentions completely
    content = content.replace(/setTheme\(.*?\)/g, '');

    // Remove dark mode button from Header
    if (filePath.includes('Header.tsx')) {
        // We'll replace the theme toggle button manually next, or do a rough scrub
    }

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Processed for isDark:', filePath);
    }
}

function traverse(dir) {
    if (!fs.existsSync(dir)) return;
    if (dir.includes('node_modules') || dir.includes('.next') || dir.includes('.git')) return;
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const fullPath = path.join(dir, file);
        if (fs.statSync(fullPath).isDirectory()) {
            traverse(fullPath);
        } else if (fullPath.endsWith('.tsx') || fullPath.endsWith('.ts')) {
            processFile(fullPath);
        }
    }
}

traverse(path.join(process.cwd(), 'app'));
traverse(path.join(process.cwd(), 'components'));
traverse(path.join(process.cwd(), 'lib'));

console.log('isDark removal script executed.');
