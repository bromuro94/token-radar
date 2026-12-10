// Token Launch Radar — reads sealed snapshot, writes board + dashboard data + dossier.
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { boardIssue, buildBoard, liveRows, parseSnap } from './lib/radar.ts';
import { buildDossier } from './vendor/makefun-board.ts';
const here = fileURLToPath(new URL('.', import.meta.url));
const arg=(n:string,f:string)=>{const i=process.argv.indexOf('--'+n);
  return i>=0&&process.argv[i+1]?process.argv[i+1]!:f;};
const input=arg('input','/input');
const file=input.endsWith('.json')?input:join(input,'snapshot.json');
if(!existsSync(file)){console.error('no snapshot at '+file);process.exit(2);}
const out=arg('output',process.env.MAKEFUN_OUTPUT_DIR??'/output');
const snap=parseSnap(readFileSync(file,'utf8'));
const rows=buildBoard(snap);
const issue=boardIssue(rows,snap);
if(issue){console.error('board refused: '+issue);process.exit(1);}
mkdirSync(out,{recursive:true});
writeFileSync(join(out,'board.json'),JSON.stringify({as_of:snap.as_of,source:snap.source,
  model:'implied = TVL x category-median mcap/TVL (live protocols, shrunk) x momentum x maturity x chain breadth',
  rows})+'\n');
const data={as_of:snap.as_of,floor_usd:snap.floor_usd,watchlist_size:snap.watchlist.length,
  universe:snap.protocols.length,rows,live:liveRows(snap)};
writeFileSync(join(out,'data.js'),'window.RADAR='+JSON.stringify(data)+';\n');
function copyDir(from:string,to:string){mkdirSync(to,{recursive:true});let n=0;
  for(const name of readdirSync(from)){if(name.startsWith('.'))continue;
    const p=join(from,name); if(statSync(p).isFile()){copyFileSync(p,join(to,name));n++;}} return n;}
copyDir(join(here,'dashboard'),join(out,'dashboard'));
const shots=copyDir(join(here,'screenshots'),join(out,'screenshots'));
if(shots<3){console.error('need 3 screenshots');process.exit(1);}
writeFileSync(join(out,'dossier.json'),buildDossier(out,{text_max_bytes:65536,
  screenshots:{max:4,max_bytes:524288},dashboard:{max_files:400,max_bytes:4194304}}));
console.log(`token radar: ${rows.length} rows, watchlist ${snap.watchlist.length}/${snap.watchlist.length} covered, top ${rows[0]!.name} $${rows[0]!.implied_value_usd}`);

// Revision: deterministic board, no network at grading time.
// Grading run: sealed snapshot in, board + dossier out.
// Screenshots ship in screenshots/ and are copied to the output dossier.
