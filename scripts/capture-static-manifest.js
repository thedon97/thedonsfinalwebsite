const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=path.resolve(__dirname,'..');
const walk=d=>fs.readdirSync(d,{withFileTypes:true}).flatMap(e=>e.isDirectory()?walk(path.join(d,e.name)):[path.join(d,e.name)]);
const files=walk(path.join(root,'static')).map(f=>({path:path.relative(path.join(root,'static'),f).replaceAll('\\','/'),bytes:fs.statSync(f).size,sha256:crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')}));
fs.writeFileSync(path.join(root,'scripts/static-manifest.json'),JSON.stringify({source:'Verified current deployment static output recovered before rebuild',files},null,2)+'\n');
console.log('Preserved '+files.length+' source assets');
