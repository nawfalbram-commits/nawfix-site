'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const root=path.resolve(__dirname,'../../..');
const sha=s=>crypto.createHash('sha256').update(s).digest('hex');
const norm=f=>fs.readFileSync(f,'utf8').replace(/\r\n/g,'\n');
const hash=f=>/\.(html?|css|js|cjs|mjs|json|svg|txt)$/i.test(f)?sha(norm(f)):sha(fs.readFileSync(f));
const expected='984a1b2731cf5beb6095684cf260af216d4851ab1144b2699cd511a771d5285d';
function verify(publish){
 const raw=norm(path.join(root,'tools/home-signature.sha256.json'));
 if(sha(raw)!==expected)throw Error('Approved manifest changed');
 const files=JSON.parse(raw);
 for(const [name,digest] of Object.entries(files)){
  if(name!=='public/index.html'&&name!=='public/agence.html'&&!name.startsWith('public/assets/home-signature/'))throw Error('Unexpected protected path');
  const target=path.join(publish,name.slice(7));
  if(!fs.existsSync(target)||hash(target)!==digest)throw Error('Protected homepage changed: '+name);
 }
 console.log('NAWFIX HOME LOCK OK');
}
function guard(publish,utils){try{verify(publish);}catch(e){utils.build.failBuild('NAWFIX HOME LOCK: '+e.message);}}
module.exports={onPreBuild:({utils})=>guard(path.join(root,'public'),utils),onPostBuild:({constants,utils})=>guard(constants.PUBLISH_DIR,utils)};
