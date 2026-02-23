const fs = require('fs');
const path = require('path');

function processFile(filePath) {
    let content = fs.readFileSync(filePath, 'utf8');
    let originalContent = content;

    // 1. Remove Tailwind 'dark:' prefixed classes
    // e.g. dark:bg-slate-800, dark:hover:bg-slate-700, dark:focus:ring-white, etc.
    content = content.replace(/\bdark:[a-zA-Z0-9\-]+\b(\/[0-9]+)?/g, '');

    // 2. Remove Theme imports
    const importsToFilter = [
        /import.*useTheme.*from\s+['"](?:@\/lib\/theme-context|next-themes)['"];?/g,
        /import.*\bThemeProvider\b.*from\s+['"](?:@\/lib\/theme-context|next-themes)['"];?/g
    ];

    for (let regex of importsToFilter) {
        content = content.replace(regex, '');
    }

    // 3. Remove typical theme hooks
    const hookRegexes = [
        /const\s*\{\s*(resolvedTheme|theme|setTheme)\s*(,\s*(resolvedTheme|theme|setTheme)\s*)*\}\s*=\s*useTheme\(\);?/g,
        /const\s*isDark\s*=\s*(resolvedTheme|theme)\s*===\s*['"]dark['"];?/g,
    ];

    for (let regex of hookRegexes) {
        content = content.replace(regex, '');
    }

    // Handle specific use cases manually or roughly
    content = content.replace(/\$\{isDark \? ['"].*?['"] : (['"].*?['"])\}/g, '$1');

    if (content !== originalContent) {
        fs.writeFileSync(filePath, content, 'utf8');
        console.log('Processed:', filePath);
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

console.log('Dark mode removal script executed.');
