const fs = require('fs');
const path = require('path');

const filePath = path.join(__dirname, '..', 'src', 'app', '(dashboard)', 'dashboard', 'page.tsx');
let content = fs.readFileSync(filePath, 'utf8');

// Replacements
content = content.replace(/text-slate-800/g, 'text-slate-100');
content = content.replace(/text-slate-700/g, 'text-slate-200');
content = content.replace(/text-slate-600/g, 'text-slate-300');
content = content.replace(/border-slate-200/g, 'border-slate-800');
content = content.replace(/border-slate-100/g, 'border-slate-850');
content = content.replace(/bg-slate-50/g, 'bg-slate-950');
content = content.replace(/divide-slate-100/g, 'divide-slate-850');

fs.writeFileSync(filePath, content, 'utf8');
console.log('Successfully updated page.tsx colors!');
