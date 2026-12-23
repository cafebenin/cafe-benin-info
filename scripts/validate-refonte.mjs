import fs from 'node:fs';
const pages=JSON.parse(fs.readFileSync('data/pages.json')); const images=JSON.parse(fs.readFileSync('data/images.json')); const snap=JSON.parse(fs.readFileSync('artifacts/snapshot-before.json'));
let e=[]; if(pages.length<88)e.push('pages<88'); if(!fs.existsSync('schemas.html'))e.push('schemas absent');
for(const i of images){if(!i.alt)e.push('alt '+i.file); if(!i.license)e.push('licence '+i.file)}
for(const p of pages){const c='social/'+p.slug+'.jpg'; if(!fs.existsSync(c))e.push('social '+c); else if(fs.statSync(c).size>300000)e.push('social lourd '+c)}
console.log(JSON.stringify({pages:pages.length,images:images.length,snapshot:snap.pages.length,errors:e.slice(0,50),errorCount:e.length},null,2)); if(e.length)process.exit(1)
