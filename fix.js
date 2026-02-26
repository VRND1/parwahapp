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
let Replaced = 0;

for (const f of files) {
    const c = fs.readFileSync(f, 'utf8');
    const lines = c.split('\n');
    let ch = false;

    for (let i = 0; i < lines.length; i++) {
        const l = lines[i];
        if (!l.includes('process.env.NODE_ENV') && !l.trim().startsWith('//') && (l.includes('console.log') || l.includes('console.warn'))) {
            const m = l.match(/^(\s*)(.*console\.(log|warn).*)$/);
            if (m) {
                // If the line has '}' before the console.log, we need to extract it to maintain formatting
                if (m[2].trim().startsWith('}') && m[2].indexOf('console.') > m[2].indexOf('}')) {
                    const idx = m[2].indexOf('console.');
                    const before = m[2].substring(0, idx);
                    const consoleCall = m[2].substring(idx);
                    lines[i] = m[1] + before + "if (process.env.NODE_ENV !== 'production') " + consoleCall;
                } else {
                    lines[i] = m[1] + "if (process.env.NODE_ENV !== 'production') " + m[2];
                }
                ch = true;
                Replaced++;
            }
        }
    }
    if (ch) {
        fs.writeFileSync(f, lines.join('\n'));
    }
}

console.log('Total fixed:', Replaced);
