import fs from 'node:fs';import vm from 'node:vm';import {createHash,webcrypto} from 'node:crypto';import {TextEncoder,TextDecoder} from 'node:util';import assert from 'node:assert/strict';
const VERSION='0.03';
const path=new URL('./BestStore.html',import.meta.url);
let html='',script='';
function incompatible(reason){const report={version:VERSION,suite:VERSION,build:html?createHash('sha256').update(html).digest('hex'):null,runtime:process.version,passed:0,failed:1,tests:[{id:'SETUP-001',status:'fail',error:reason}],releaseGate:'preview-only'};fs.writeFileSync(new URL('./BestStore-TestResults.json',import.meta.url),JSON.stringify(report,null,2));console.error(reason);process.exit(1);}
try{html=fs.readFileSync(path,'utf8')}catch{incompatible('BestStore.html missing or unreadable. Extract the complete matching ZIP into a new folder.');}
if(!html.includes('BestStore v'+VERSION+' — Development Preview'))incompatible('Application version mismatch. TestLab v'+VERSION+' requires BestStore.html v'+VERSION+'. Extract both from the same ZIP.');
const match=html.match(/<script>([\s\S]*?)<\/script>/);if(!match)incompatible('Application script missing.');script=match[1];
const results=[];async function test(id,fn){try{await fn();results.push({id,status:'pass'})}catch(e){results.push({id,status:'fail',error:String(e.message).slice(0,160)})}}
const section=(a,b)=>{const start=script.indexOf(a),end=script.indexOf(b,start+1);if(start<0||end<0)incompatible('Required production source section missing: '+a);return script.slice(start,end);};
const ctx=vm.createContext({crypto:webcrypto,TextEncoder,TextDecoder,atob,btoa,Uint8Array,console,structuredClone});
vm.runInContext('const KDF_ITERATIONS=600000, LEGACY_ITERATIONS=310000, MAX_FILE=16*1024*1024;'+section('function validateEnvelope(obj)','async function readEnvelope')+section('const enc = new TextEncoder()','/* =========================================================================\n     5.')+section('function randInt(max)','document.querySelectorAll(".gen-mode-btn")')+';globalThis.api={encryptVault,decryptVault,validateEnvelope,validateData,deriveAesKey,randInt};',ctx);
const a=ctx.api,key=new TextEncoder().encode('mode:alpha|synthetic-test-only-passphrase'), data={name:'Test',entries:[{id:'1',use:'Example',username:'dummy',password:'dummy',note:''}]};let env;
await test('STATIC-001',()=>new vm.Script(script));await test('STATIC-002',()=>assert(html.includes('sha256-'+createHash('sha256').update(script).digest('base64'))));
await test('CRYPTO-001',async()=>{env=await a.encryptVault(data,key);assert.equal(env.iterations,600000);assert.equal(JSON.stringify(await a.decryptVault(env,key)),JSON.stringify(data))});
await test('CRYPTO-002',async()=>assert.rejects(a.decryptVault(env,new Uint8Array([1,2,3]))));
for(const k of ['ciphertext','salt','iv'])await test('CRYPTO-TAMPER-'+k,async()=>{let x={...env,[k]:(env[k][0]==='A'?'B':'A')+env[k].slice(1)};await assert.rejects(a.decryptVault(x,key))});
await test('CRYPTO-003',async()=>{const second=await a.encryptVault(data,key);assert.notEqual(env.salt,second.salt);assert.notEqual(env.iv,second.iv)});
await test('LEGACY-001',async()=>{const salt=webcrypto.getRandomValues(new Uint8Array(16)),iv=webcrypto.getRandomValues(new Uint8Array(12));const k=await a.deriveAesKey(key,salt,310000);const c=await webcrypto.subtle.encrypt({name:'AES-GCM',iv},k,new TextEncoder().encode(JSON.stringify(data)));const x={...env,iterations:310000,salt:Buffer.from(salt).toString('base64'),iv:Buffer.from(iv).toString('base64'),ciphertext:Buffer.from(c).toString('base64')};assert.equal(JSON.stringify(await a.decryptVault(x,key)),JSON.stringify(data))});
for(const x of [{iterations:1},{iterations:999999999},{iterations:'600000'},{cipher:'bad'},{kdf:'bad'},{salt:'AAAA'},{iv:'AAAA'},{ciphertext:'???'}])await test('FORMAT-'+Object.keys(x)[0]+'-'+results.length,()=>assert.throws(()=>a.validateEnvelope({...env,...x})));
await test('SCHEMA-001',()=>assert.throws(()=>a.validateData({...data,entries:[data.entries[0],data.entries[0]]})));await test('SCHEMA-002',()=>assert.throws(()=>a.validateData({...data,entries:[{...data.entries[0],password:123}]})));
await test('RNG-001',()=>{for(let i=0;i<10000;i++){let n=a.randInt(9);assert(n>=0&&n<9)}});
vm.runInContext(section('function executionStatus','const environment')+';globalThis.check={executionStatus,validateNewMaster}',ctx);
const {executionStatus,validateNewMaster}=ctx.check;
for(const [id,protocol,host,secure,cryptoReady,top,expected] of [['file','file:','',true,true,true,'ready'],['android','content:','',true,true,true,'ready'],['android-insecure','content:','',false,false,true,'unsupported'],['loopback','http:','127.0.0.1',true,true,true,'ready'],['remote','https:','themaptable-prog.github.io',true,true,true,'remote'],['embedded','file:','',true,true,false,'remote'],['spoof','https:','localhost.example.com',true,true,true,'remote']]) await test('ENV-'+id,()=>assert.equal(executionStatus(protocol,host,secure,cryptoReady,top),expected));
await test('AUTH-70',()=>{const x='a'.repeat(70);validateNewMaster('alphanumeric',x,x)});
await test('AUTH-short',()=>assert.throws(()=>validateNewMaster('alphanumeric','short','short')));
await test('AUTH-mode',()=>assert.throws(()=>validateNewMaster('integer','1'.repeat(70),'1'.repeat(70))));
await test('AUTH-confirm',()=>assert.throws(()=>validateNewMaster('alphanumeric','a'.repeat(70),'b'.repeat(70))));
vm.runInContext(section('function masterStatusText','function refreshMasterStatus')+section('function keepCreationDraft','function clearAuthInputs')+';globalThis.mobile={masterStatusText,keepCreationDraft}',ctx);
const {masterStatusText,keepCreationDraft}=ctx.mobile;
await test('AUTH-confirm-short',()=>assert.throws(()=>validateNewMaster('alphanumeric','a'.repeat(70),'a'.repeat(12)),/Confirmation field/));
await test('AUTH-counts',()=>assert.equal(masterStatusText('a'.repeat(70),'a'.repeat(12)),'Master: 70 characters | Confirmation: 12 characters | Confirmation too short'));
await test('AUTH-match',()=>assert.match(masterStatusText('a'.repeat(70),'a'.repeat(70)),/Match$/));
await test('AUTH-draft-grace',()=>{assert(keepCreationDraft(true,false,29999));assert(!keepCreationDraft(true,false,30000));assert(!keepCreationDraft(false,false,1));assert(!keepCreationDraft(true,true,1))});
const report={version:VERSION,suite:VERSION,build:createHash('sha256').update(html).digest('hex'),time:new Date().toISOString(),runtime:process.version,passed:results.filter(x=>x.status==='pass').length,failed:results.filter(x=>x.status==='fail').length,tests:results,unverified:['Real browser workflow','Native filesystem permissions and actual writes','Mobile touch','Clipboard','Lifecycle and suspension','Cloud sync'],releaseGate:'preview-only'};fs.writeFileSync(new URL('./BestStore-TestResults.json',import.meta.url),JSON.stringify(report,null,2));console.log(JSON.stringify({passed:report.passed,failed:report.failed,releaseGate:report.releaseGate}));if(report.failed)process.exitCode=1;
