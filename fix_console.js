const fs = require('fs');
const path = require('path');

function walk(d) {
    const r = [];
    for (const f of fs.readdirSync(d)) {
        const p = path.join(d, f);
        const s = fs.statSync(p);
        if (s.isDirectory() && !f.startsWith('.') && f !== 'node_modules') {
            r.push(...walk(p));
        } else if (f.endsWith('.ts') || f.endsWith('.tsx')) {
            r.push(p);
        }
    }
    return r;
}

const files = walk('app').concat(walk('lib'));
let cLog = 0;

for (const f of files) {
    const c = fs.readFileSync(f, 'utf8');
    if (c.includes('console.(')) {
        fs.writeFileSync(f, c.replace(/console\.\(/g, 'console.log('));
        cLog++;
    }
}

console.log('Fixed files:', cLog);
