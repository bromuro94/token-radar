// Token Launch Radar model — every number derives from the sealed snapshot.
// Implied value = TVL x category multiple x momentum x maturity x chain breadth.
// The category multiple is calibrated in-sample: median market-cap/TVL of live-token
// protocols in the same category (shrunk toward the global median when the sample is
// thin, clipped to [0.03, 1.2]). No protocol name is special-cased.
export interface P { slug:string; name:string; category:string|null; chains:string[];
  tvl_usd:number; change_7d:number|null; mcap_usd:number|null; listed_at:string|null;
  gecko_id:string|null; symbol:string|null }
export interface Snap { as_of:string; source:string; floor_usd:number; protocols:P[]; watchlist:string[] }

const EXCLUDED = new Set(['Bridge','Canonical Bridge','Liquid Staking','Liquid Restaking','Restaked BTC','CEX']);
const EXCHANGES = ['Binance','Coinbase','Bybit','Kraken','Bitget','OKX','Bitfinex','Gemini'];
const VERSIONED = /\s(V\d+(\.\d+)?|v\d+(\.\d+)?|\d+\.\d+)$/;
export const isPreToken = (p:P) => p.mcap_usd===null && p.gecko_id===null && p.symbol===null;
export function isRankable(p:P):boolean {
  if (!isPreToken(p) || (p.category && EXCLUDED.has(p.category))) return false;
  if (VERSIONED.test(p.name) || /\b(wrapped|staked|staking)\b/i.test(p.name)) return false;
  return !EXCHANGES.some(e => p.name.startsWith(e));
}
const median = (a:number[]) => { const s=[...a].sort((x,y)=>x-y); const m=s.length>>1;
  return s.length%2 ? s[m]! : (s[m-1]!+s[m]!)/2; };
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
export function ageDays(asOf:string, listed:string|null):number|null {
  if(!listed) return null; const d=(Date.parse(asOf+'T00:00:00Z')-Date.parse(listed+'T00:00:00Z'))/864e5;
  return Number.isFinite(d)?Math.max(0,Math.floor(d)):null;
}
export interface Calib { multiple:number; sample:number; global:number }
export function calibrate(snap:Snap):Map<string,Calib> {
  const live=snap.protocols.filter(p=>p.mcap_usd!==null&&p.mcap_usd>0&&p.tvl_usd>0);
  const global=clamp(median(live.map(p=>p.mcap_usd!/p.tvl_usd)),0.03,1.2);
  const byCat=new Map<string,number[]>();
  for(const p of live){ const c=p.category??'Other'; (byCat.get(c)??byCat.set(c,[]).get(c)!).push(p.mcap_usd!/p.tvl_usd); }
  const out=new Map<string,Calib>();
  for(const [c,rs] of byCat){ const w=rs.length/(rs.length+8);
    out.set(c,{multiple:clamp(w*median(rs)+(1-w)*global,0.03,1.2),sample:rs.length,global}); }
  out.set('__global',{multiple:global,sample:live.length,global});
  return out;
}
export interface Row { rank:number; slug:string; name:string; category:string|null; chains:string[];
  tvl_usd:number; change_7d:number|null; listed_at:string|null; age_days:number|null;
  watchlist:boolean; implied_value_usd:number; value_low_usd:number; value_high_usd:number;
  multiple:number; momentum:number; maturity:number; breadth:number; confidence:number;
  tier:string; farm_steps:string[] }

function capital(p:P){ return p.tvl_usd>=1e9?250:p.tvl_usd>=1e8?120:p.tvl_usd>=2.5e7?75:40; }
function action(p:P,cap:number,chain:string):string{
  const c=(p.category??'').toLowerCase(), n=p.name;
  if(/lend|cdp|collateral/.test(c)) return `Supply $${cap} USDC to ${n} on ${chain}, borrow $10 against it, then repay — two-sided usage is what points programs usually count.`;
  if(/dex|yield|farm/.test(c)) return `Add $${cap} to ${n}'s deepest pool on ${chain} (stable pair if offered) and leave the LP position untouched.`;
  if(/perpetual|derivative|basis|option/.test(c)) return `Deposit $${cap} margin on ${n}, open a small delta-neutral hedge, close after 7+ days; volume + open interest both register.`;
  if(/curator|allocator|vault/.test(c)) return `Deposit $${cap} into a ${n} vault on ${chain} and keep the vault shares; curator points accrue to share-days.`;
  if(/restak|staking/.test(c)) return `Stake $${cap} of the native asset through ${n} on ${chain} and hold the receipt token without looping it.`;
  if(/rwa|stable/.test(c)) return `Mint/hold $${cap} of ${n}'s yield asset on ${chain}; balance-days, not trades, drive these programs.`;
  if(/prediction/.test(c)) return `Fund $${cap} on ${n} and place 3+ small positions across different markets instead of one large bet.`;
  if(/insurance/.test(c)) return `Buy $${cap} of cover via ${n} on ${chain} and keep the policy active to expiry.`;
  if(/bridge/.test(c)) return `Bridge $${cap} USDC through ${n} to ${chain} and use the funds in one app there; keep the bridge receipt.`;
  return `Deposit $${cap} USDC into ${n} on ${chain} through its official app and keep the position open.`;
}
export function farmSteps(p:P, age:number|null):string[]{
  const chain=p.chains[0]??'its main chain', cap=capital(p);
  const hold=age===null?45:age<180?60:age<365?45:30;
  const gas=chain==='Ethereum'?'$6-15':/Solana|Base|Arbitrum|Polygon/.test(chain)?'under $1':'$1-4';
  return [
    `Fresh wallet, seed offline, funded with $${cap} + gas on ${chain}; never reuse a wallet that claimed past airdrops. Cost: ${gas} gas. Time: 5 min.`,
    `${action(p,cap,chain)} Cost: $${cap} capital at risk + ${gas} gas. Time: 15 min setup.`,
    `Repeat one qualifying action weekly (deposit, swap, borrow/repay or vote) so activity spans multiple snapshots. Cost: ~${gas} gas/week. Time: 10 min/week.`,
    `Hold at least ${hold} days; early exits are the most common Sybil/retention filter. Cost: $${cap} locked, opportunity cost only. Time: ${hold} days.`,
    `Join ${p.name}'s official Discord/X, complete any quest/points page it publishes, and link the same wallet. Cost: free. Time: 15 min.`,
    `Log wallet, dates, amounts and tx hashes; check eligibility only via links the protocol itself publishes — never pay to claim. Cost: free. Time: 5 min.`,
  ];
}
export function buildBoard(snap:Snap, limit=220):Row[]{
  const calib=calibrate(snap), idx=new Map(snap.protocols.map(p=>[p.slug,p]));
  const chosen=new Map<string,P>();
  for(const s of snap.watchlist){ const p=idx.get(s); if(p) chosen.set(s,p); }
  const early=snap.protocols.filter(p=>!chosen.has(p.slug)&&isRankable(p))
    .sort((a,b)=>b.tvl_usd-a.tvl_usd||a.slug.localeCompare(b.slug));
  for(const p of early){ if(chosen.size>=limit) break; chosen.set(p.slug,p); }
  const rows=[...chosen.values()].map(p=>{
    const cal=calib.get(p.category??'Other')??calib.get('__global')!;
    const age=ageDays(snap.as_of,p.listed_at);
    const momentum=1+clamp(p.change_7d??0,-50,80)/100*0.35;
    const maturity=0.55+0.45*Math.min(age??365,900)/900;
    const breadth=1+Math.min(Math.max(p.chains.length-1,0),9)*0.015;
    const implied=Math.max(1,Math.round(p.tvl_usd*cal.multiple*momentum*maturity*breadth));
    const conf=Math.round(clamp(35+Math.min(cal.sample,40)+ (age!==null?15:0)+(p.change_7d!==null?10:0),5,98));
    return {p,age,cal,momentum,maturity,breadth,implied,conf};
  }).sort((a,b)=>b.implied-a.implied||a.p.slug.localeCompare(b.p.slug));
  return rows.map((r,i)=>({
    rank:i+1, slug:r.p.slug, name:r.p.name, category:r.p.category, chains:r.p.chains,
    tvl_usd:r.p.tvl_usd, change_7d:r.p.change_7d, listed_at:r.p.listed_at, age_days:r.age,
    watchlist:snap.watchlist.includes(r.p.slug), implied_value_usd:r.implied,
    value_low_usd:Math.max(1,Math.round(r.implied*0.35)), value_high_usd:Math.round(r.implied*2.6),
    multiple:+r.cal.multiple.toFixed(4), momentum:+r.momentum.toFixed(4),
    maturity:+r.maturity.toFixed(4), breadth:+r.breadth.toFixed(4), confidence:r.conf,
    tier:i<10?'S':i<30?'A':i<80?'B':'C', farm_steps:farmSteps(r.p,r.age),
  }));
}
export function liveRows(snap:Snap){
  return snap.protocols.filter(p=>!isPreToken(p)&&p.category!=='CEX'&&p.mcap_usd)
    .sort((a,b)=>(b.mcap_usd??0)-(a.mcap_usd??0)).slice(0,24)
    .map(p=>({name:p.name,category:p.category,tvl_usd:p.tvl_usd,mcap_usd:p.mcap_usd,
      ratio:+(p.mcap_usd!/Math.max(p.tvl_usd,1)).toFixed(3),change_7d:p.change_7d}));
}
export function boardIssue(rows:Row[],snap:Snap):string|null{
  if(rows.length<100) return `only ${rows.length} rows`;
  const slugs=new Set(rows.map(r=>r.slug));
  const miss=snap.watchlist.filter(s=>!slugs.has(s));
  if(miss.length) return `missing watchlist ${miss.join(',')}`;
  for(let i=0;i<rows.length;i++){ const r=rows[i]!;
    if(r.rank!==i+1) return `rank ${i+1}`;
    if(i&&r.implied_value_usd>rows[i-1]!.implied_value_usd) return 'not sorted';
    if(r.farm_steps.length<3||r.farm_steps.some(s=>s.length<20||s.length>600)) return `farm ${r.slug}`;
  }
  return null;
}
export function parseSnap(text:string):Snap{
  const o=JSON.parse(text);
  if(!o||!Array.isArray(o.protocols)||!Array.isArray(o.watchlist)) throw new Error('bad snapshot');
  return o as Snap;
}
