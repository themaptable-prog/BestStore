// Local configuration only. No provider login, network requests or automatic pruning.
import fs from 'node:fs/promises';
import path from 'node:path';
import os from 'node:os';
import {createInterface} from 'node:readline/promises';
import {backup} from './BestStoreSync.mjs';
const config=path.join(os.homedir(),'.beststore-sync-v010.json');
try{
 if(process.argv.includes('--run')){const c=JSON.parse(await fs.readFile(config,'utf8'));console.log(JSON.stringify(await backup(c.source,c.destination)));}
 else{const rl=createInterface({input:process.stdin,output:process.stdout});try{console.log('Use an encrypted .enc source and a separate existing backup directory. No deletion.');const source=await fs.realpath((await rl.question('Source file (absolute path): ')).trim());const destination=await fs.realpath((await rl.question('Independent backup directory: ')).trim());console.log(JSON.stringify(await backup(source,destination)));await fs.writeFile(config,JSON.stringify({source,destination},null,2),{flag:'wx',mode:0o600});console.log('Configuration saved. Run node SetupSync.mjs --run. To reconfigure, manually remove the existing configuration first.');}finally{rl.close();}}
}catch(e){console.error('Setup failed: '+e.message);process.exitCode=1;}
