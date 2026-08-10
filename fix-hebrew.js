const fs = require('fs');
const path = require('path');

const appJsPath = 'C:\\Users\\User\\Documents\\GitHub\\RupProject\\Frontend\\js\\core\\app.js';
const pagesJsPath = 'C:\\Users\\User\\Documents\\GitHub\\RupProject\\Frontend\\js\\pages\\pages.js';

// Read both files
let appContent = fs.readFileSync(appJsPath, 'utf8');
let pagesContent = fs.readFileSync(pagesJsPath, 'utf8');

console.log('Initial content length:');
console.log(`  app.js: ${appContent.length} chars`);
console.log(`  pages.js: ${pagesContent.length} chars`);

// Mapping of corrupted Hebrew to proper Hebrew
const replacements = [
    // Error messages
    { from: '׳©׳\'׳™׳׳"', to: 'שגיאה' },
    { from: '׳'׳×׳'׳•׳'׳× ׳"׳©׳¨׳×', to: 'בטעינת הנתונים' },
    // Modal labels
    { from: '׳'׳™׳¨׳"', to: 'בירה' },
    { from: '׳׳•׳›׳׳•׳¡׳™׳™׳"', to: 'אוכלוסייה' },
    { from: '׳©׳˜׳—', to: 'שטח' },
    { from: '׳©׳₪׳"', to: 'שפה' },
    { from: '׳׳˜׳'׳¢', to: 'מטבע' },
    { from: '׳׳–׳•׳¨', to: 'אזור' },
    // Status
    { from: '׳'׳™׳§׳¨׳×׳™', to: 'ביקרתי' },
    { from: '׳¨׳•׳¦׳"', to: 'רוצה' },
];

let appChanges = 0;
let pagesChanges = 0;

for (const repl of replacements) {
    const count1 = (appContent.match(new RegExp(repl.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    if (count1 > 0) {
        appContent = appContent.replace(new RegExp(repl.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), repl.to);
        appChanges += count1;
        console.log(`app.js: '${repl.from}' -> '${repl.to}' (${count1} times)`);
    }
    
    const count2 = (pagesContent.match(new RegExp(repl.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g')) || []).length;
    if (count2 > 0) {
        pagesContent = pagesContent.replace(new RegExp(repl.from.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'g'), repl.to);
        pagesChanges += count2;
        console.log(`pages.js: '${repl.from}' -> '${repl.to}' (${count2} times)`);
    }
}

console.log(`\nTotal replacements: app.js=${appChanges}, pages.js=${pagesChanges}`);

// Write back
fs.writeFileSync(appJsPath, appContent, 'utf8');
fs.writeFileSync(pagesJsPath, pagesContent, 'utf8');

console.log('Files written successfully!');
