import {defaults as d,solve,positions} from './layout.mjs'
import assert from 'node:assert/strict'
let r=solve(d)
assert.equal(r.best.count,5);assert.equal(r.best.sheets,100);assert.equal(r.baseline.sheets,167);assert.equal(r.grid.sheets,125)
assert.equal(solve({...d,rotate:false}).best.sheets,167)
assert.equal(solve({...d,n:1}).best.sheets,1)
assert.throws(()=>solve({...d,a:1000,b:1500}));assert.throws(()=>solve({...d,n:-1}));assert.throws(()=>solve({...d,gap:.1}))
let passes=0
for(let i=0;i<1200;i++){
 const job={...d,w:180+i%90,h:210+(i*17)%190,a:42+i%55,b:28+(i*7)%70,margin:i%14,gap:i%7,n:i+1,rotate:i%6!==1}
 const {best,grid,baseline}=solve(job),p=Array.from(positions(best,job.gap))
 assert.equal(p.length,best.count);assert(best.count>=grid.count&&grid.count>=baseline.count)
 for(let [j,u] of p.entries()){
  assert(u.x>=job.margin&&u.x+u.w<=job.w-job.margin&&u.y>=job.margin&&u.y+u.h<=job.h-job.margin)
  assert(!u.turn||job.rotate)
  for(let v of p.slice(0,j))assert(u.x+u.w+job.gap<=v.x||v.x+v.w+job.gap<=u.x||u.y+u.h+job.gap<=v.y||v.y+v.h+job.gap<=u.y)
 }
 assert(best.sheets*best.count>=job.n&&(best.sheets-1)*best.count<job.n)
 passes++
}
console.log('PASS',passes,'geometry and capacity cases, edge margins, gutter, directional stock, partial sheets, invalid input')

import {proofFor,cutList} from './layout.mjs'
for(const mode of ['best','baseline','grid']){
 for(const n of [1,2,3,4,5,6,9,10,11,500,501,503,1000000]){
  let job={...d,n}
  let first=proofFor(job,mode,false),tail=proofFor(job,mode,true)
  assert.equal(first.count,Math.min(n,first.plan.count))
  assert.equal(tail.count,(n-1)%first.plan.count+1)
  assert.equal(tail.last,first.plan.sheets>1)
  const slots=cutList(job,first.plan).split('\r\n').slice(1).map(x=>x.split(','))
  assert.equal(slots.reduce((s,row)=>s+Number(row[1]),0),n)
  assert.equal(slots.filter(x=>x[0]==='last').length,n%first.plan.count)
 }
}
assert.throws(()=>proofFor({...d,w:135,h:180},'baseline',false),/original orientation/)
assert.equal(proofFor({...d,w:135,h:180},'best',false).plan.count,1)
assert.equal(proofFor(d,'__proto__',false).mode,'best')
console.log('PASS 39 proof and cut-list comparisons, rotation-only fit and invalid selection')
