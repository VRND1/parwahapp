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

const files = walk('app/api');
let fixed = 0;

for (const f of files) {
    let c = fs.readFileSync(f, 'utf8');
    if (c.includes('error.message')) {
        const newC = c.replace(/error:\s*error\.message\s*\|\|\s*('[^']+')/g, "error: process.env.NODE_ENV === 'development' ? (error.message || $1) : $1");
        if (newC !== c) {
            fs.writeFileSync(f, newC);
            console.log('Fixed', f);
            fixed++;
        }
    }
}
console.log('Total fixed API routes:', fixed);
