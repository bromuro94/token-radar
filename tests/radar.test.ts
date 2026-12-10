import { test } from 'node:test';
import assert from 'node:assert';
import { readFileSync } from 'node:fs';
import { buildBoard, boardIssue, calibrate, isRankable, parseSnap } from '../lib/radar.ts';
const snap=parseSnap(readFileSync(process.env.SNAPSHOT??'/tmp/mfkit/token-radar-01-kit/input/snapshot.json','utf8'));
test('board >=100, watchlist covered, sorted',()=>{
  const rows=buildBoard(snap); assert.ok(rows.length>=100); assert.equal(boardIssue(rows,snap),null);
  assert.ok(rows.every((r,i)=>r.rank===i+1));
});
test('no live-token or wrapped/CEX rows ranked',()=>{
  const rows=buildBoard(snap), idx=new Map(snap.protocols.map(p=>[p.slug,p]));
  for(const r of rows) assert.ok(isRankable(idx.get(r.slug)!)||snap.watchlist.includes(r.slug),r.slug);
});
test('calibration from live protocols, clipped',()=>{
  for(const c of calibrate(snap).values()) assert.ok(c.multiple>=0.03&&c.multiple<=1.2);
});
test('farm steps concrete with cost+time',()=>{
  for(const r of buildBoard(snap)) for(const s of r.farm_steps){
    assert.ok(s.length>=20&&s.length<=600); assert.match(s,/Cost:/); assert.match(s,/Time:/); }
});
test('deterministic',()=>assert.deepEqual(buildBoard(snap),buildBoard(snap)));
