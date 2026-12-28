const fs=require('fs'),path=require('path'),crypto=require('crypto'),cp=require('child_process');
const root=path.resolve(__dirname,'..'),staticRoot=path.join(root,'static');
const manifest=require('./static-manifest.json');
const hash=f=>crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex');
for(const item of manifest.files){const file=path.join(staticRoot,item.path);if(!fs.existsSync(file)||hash(file)!==item.sha256)throw Error('Preserved asset changed: '+item.path);}
if(process.argv.includes('--verify-only')){console.log('Verified '+manifest.files.length+' preserved static originals');process.exit(0);}
const output=path.join(root,process.env.DON_RELEASE_BUILD==='1'?'dist-release':'dist');
if(!['dist','dist-release'].includes(path.basename(output))||path.dirname(output)!==root)throw Error('Unsafe output');
// Preserve source first, render current server template, then replace only generated outputs.
// The exact recovered production homepage is the authored static source. Dynamic SEO routes are built separately; never replace its layout with a server-rendered fallback.
const terser=require('terser');
(async()=>{
const outputs={};
for(const name of ['main','bootstrap']){const result=await terser.minify((name==='main'?fs.readFileSync(path.join(root,'server/jewelry-filters.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'public/easton-guide.js'),'utf8')+'\n'+fs.readFileSync(path.join(root,'public/local-guides.js'),'utf8')+'\n':'')+fs.readFileSync(path.join(root,name+'.js'),'utf8'),{compress:{passes:2},mangle:true,ecma:2020,format:{comments:false}});if(!result.code)throw Error('Empty client bundle');outputs[name+'.min.js']=result.code;}
// main.min.js and bootstrap.min.js are served "immutable" for a year, so every reference carries a fingerprint of the file's
// own contents: any code change gets a new URL and every browser picks it up on the next visit.
const fingerprint=s=>crypto.createHash('sha256').update(s).digest('hex').slice(0,12);
outputs['bootstrap.min.js']=outputs['bootstrap.min.js'].replace(/main\.min\.js\?v=[\w.-]+/g,'main.min.js?v='+fingerprint(outputs['main.min.js']));
const filmVersion=fingerprint(fs.readFileSync(path.join(root,'public/don-film.js'),'utf8'));
const stampVersions=html=>html.replace(/don-film\.js\?v=[\w.-]+/g,'don-film.js?v='+filmVersion).replace(/bootstrap\.min\.js\?v=[\w.-]+/g,'bootstrap.min.js?v='+fingerprint(outputs['bootstrap.min.js'])).replace(/main\.min\.js\?v=[\w.-]+/g,'main.min.js?v='+fingerprint(outputs['main.min.js']));
const serverTemplate=path.join(root,'server/template.html'),templateBefore=fs.readFileSync(serverTemplate,'utf8'),templateAfter=stampVersions(templateBefore);
if(templateAfter!==templateBefore)fs.writeFileSync(serverTemplate,templateAfter);
fs.rmSync(output,{recursive:true,force:true});fs.cpSync(staticRoot,output,{recursive:true});
for(const [name,body]of Object.entries(outputs))fs.writeFileSync(path.join(output,name),body);
const originalHtml=fs.readFileSync(path.join(staticRoot,'index.html'),'utf8'),authoredHtml=fs.readFileSync(path.join(root,'index.html'),'utf8');
const body=html=>html.match(/<body\b[\s\S]*$/i)?.[0];
const approvedCopy=require('./approved-home-copy.json'); const expectedBody=approvedCopy.reduce((html,[from,to])=>html.replaceAll(from,to),body(originalHtml)||'');
if(!body(originalHtml)||expectedBody!==body(authoredHtml))throw Error('Homepage body differs from approved production; visual review required');
fs.writeFileSync(path.join(output,'index.html'),stampVersions(authoredHtml));
const film=path.join(root,'public/don-film.js');if(fs.existsSync(film))fs.copyFileSync(film,path.join(output,'don-film.js'));
fs.copyFileSync(path.join(root,'public/collection-navigation.css'),path.join(output,'collection-navigation.css'));
const admin=path.join(root,'public/admin-leads.html');if(fs.existsSync(admin))fs.copyFileSync(admin,path.join(output,'admin-leads.html'));
fs.cpSync(path.join(root,'public/images/search'),path.join(output,'images/search'),{recursive:true});
fs.cpSync(path.join(root,'public/images/home'),path.join(output,'images/home'),{recursive:true});
const generated=new Set(['main.min.js','bootstrap.min.js','index.html','tennis-builder.js','don-film.js']);
for(const item of manifest.files)if(!generated.has(item.path)&&hash(path.join(output,item.path))!==item.sha256)throw Error('Build modified original '+item.path);
console.log('Built current storefront; preserved '+manifest.files.length+' static paths with byte verification.');
})().catch(e=>{console.error(e);process.exitCode=1});


