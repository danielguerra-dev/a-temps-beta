// Check exactly the Git index before commit/publication. Never print secret values.
import {execFileSync} from 'node:child_process';import assert from 'node:assert/strict';
const files=execFileSync('git',['ls-files','-z'],{encoding:'utf8'}).split('\0').filter(Boolean);
assert(files.length,'Empty Git index');
const bad=[];let total=0;
const patterns=[new RegExp('-----BEGIN '+'(?:RSA |EC |OPENSSH )?PRIVATE KEY-----'),/gh[pousr]_[A-Za-z0-9]{30,}/,/github_pat_[A-Za-z0-9_]{40,}/,/AKIA[0-9A-Z]{16}/,/AIza[0-9A-Za-z_-]{35}/];
for(const f of files){
 if(/(^|\/)(node_modules|\.qa|delivery|build|dist|\.gradle|Pods)(\/|$)/.test(f)|| /\.(apk|aab|p12|pfx|pem|key|keystore|jks|zip|obj|pbf|dump|sqlite)$/i.test(f)||(/(^|\/)\.env/.test(f)&&!f.endsWith('.env.example'))|| /(^|\/)(local.properties|google-services.json|GoogleService-Info.plist)$/.test(f)){bad.push({file:f,reason:'excluded file'});continue;}
 const data=execFileSync('git',['show',':'+f],{maxBuffer:25*1024*1024});total+=data.length;
 if(/\b192\.168\.\d{1,3}\.\d{1,3}\b/.test(data.toString('utf8')) || /[A-Za-z]:[\\/]Users[\\/](?!USUARIO|USERNAME|PUBLIC|DEFAULT)[^\\/\s'"]+[\\/]/i.test(data.toString('utf8')))bad.push({file:f,reason:'personal path or LAN address'});
 if(data.length>20*1024*1024)bad.push({file:f,reason:'large file'});
 if(patterns.some(p=>p.test(data.toString('utf8'))))bad.push({file:f,reason:'possible credential'});
}
if(bad.length){console.error(JSON.stringify(bad));process.exit(1);}
console.log(JSON.stringify({files:files.length,totalBytes:total,knownSecretPatterns:'none detected',excludedFiles:'none',note:'Pattern scan plus manual review; not a guarantee of absence of every possible secret'}));
