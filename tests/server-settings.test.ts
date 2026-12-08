import { test } from 'node:test';
import assert from 'node:assert/strict';
import {validateServerUrl, readServerUrl, saveServerUrl, SERVER_URL_KEY} from '../src/real/serverEndpoint';
// Synthetic local endpoint, not a developer address.
const local = 'http://' + [10, 23, 45, 67].join('.') + ':3001';
test('server configuration accepts LAN and HTTPS, canonicalizes slash',()=>{
 assert.equal(validateServerUrl(' '+local+'/ '),local);
 assert.equal(validateServerUrl('http://pc.local:3001'),'http://pc.local:3001');
 assert.equal(validateServerUrl('https://example.com/'),'https://example.com');
});
test('server configuration rejects credentials, arbitrary HTTP and query/path URLs',()=>{
 for(const url of ['javascript:alert(1)','file:///etc/passwd','http://example.com:3001','https://user:pass@example.com','https://example.com/api','https://example.com/?token=a','https://example.com/#x','http://0.0.0.0:3001','not a URL']) assert.throws(()=>validateServerUrl(url));
});
test('server choice persists and invalid stored settings cannot override requests',()=>{
 const store=new Map<string,string>(); const storage={getItem:(k:string)=>store.get(k)??null,setItem:(k:string,v:string)=>{store.set(k,v)}};
 assert.equal(readServerUrl(storage),'');saveServerUrl(local,storage);assert.equal(readServerUrl(storage),local);
 store.set(SERVER_URL_KEY,'javascript:alert(1)');assert.equal(readServerUrl(storage),'');
 assert.throws(()=>saveServerUrl(local,{setItem:()=>{throw new Error('storage blocked')}}));
});
