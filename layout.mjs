// All dimensions use integer millimetres. Expand each slot on its right and bottom
// by one gutter, then expand the printable sheet once. Neighboring slots share it.
export const defaults={w:297,h:420,a:148,b:105,margin:8,gap:3,n:500,rotate:true}
export function solve(o) {
 const {w,h,a,b,margin:m,gap:g,n,rotate}=o
 if(![w,h,a,b,m,g,n].every(Number.isSafeInteger)||Math.min(w,h,a,b)<10||
   Math.max(w,h)>1500||Math.max(a,b)>1500||m<0||m>250||g<0||g>50||n<1||n>1000000)
  throw Error('Use whole millimetres. Dimensions 10–1500, margins 0–250, gap 0–50, quantity 1–1,000,000.')
 const W=w-2*m+g,H=h-2*m+g,A=a+g,B=b+g
 if(W<=0||H<=0)throw Error('The margin covers the entire sheet. Reduce it first.')
 let all=[]
 function add(k,l,split){
  const sets=[k,l].filter(t=>t&&t.cols*t.rows>0)
  if(!sets.length)return
  if(l&&sets.length<2)return
  const count=sets.reduce((s,t)=>s+t.cols*t.rows,0)
  all.push({sets,split,count,sheets:Math.ceil(n/count)})
 }
 function tiles(x,y,width,height,turn){
  const sx=turn?B:A,sy=turn?A:B
  return {x:x+m,y:y+m,width:sx-g,height:sy-g,cols:Math.floor(width/sx),rows:Math.floor(height/sy),turn}
 }
 add(tiles(0,0,W,H,false),null,'Straight')
 if(rotate&&A!==B){
  add(tiles(0,0,W,H,true),null,'Rotated')
  for(let x=A;x<=W-B;x+=A)add(tiles(0,0,x,H,false),tiles(x,0,W-x,H,true),'Column split')
  for(let y=B;y<=H-A;y+=B)add(tiles(0,0,W,y,false),tiles(0,y,W,H-y,true),'Row split')
 }
 if(!all.length)throw Error('No card fits with this margin. Try a bigger sheet or enable rotation.')
 const straight=all[0].split==='Straight'?all[0]:null
 const grid=all.filter(t=>t.sets.length===1).sort((a,b)=>b.count-a.count)[0]
 all.sort((a,b)=>b.count-a.count||a.sets.length-b.sets.length)
 const best=all[0], baseline=straight||grid
 return {best,grid,baseline,straight,capacity:best.sheets*best.count,saved:baseline.sheets-best.sheets,
   waste:1-(a*b*n)/(w*h*best.sheets),alternatives:all.length}
}
export function* positions(layout,gap) {
 for(const t of layout.sets)
 for(let j=0;j<t.rows;j++)
 for(let i=0;i<t.cols;i++)yield {x:t.x+i*(t.width+gap),y:t.y+j*(t.height+gap),w:t.width,h:t.height,turn:t.turn}
}

// Preview, printed proof and the shared view all refer to the same side of the order.
export function proofFor(job,selection,tail) {
 const result=solve(job)
 const mode=['grid','best','baseline'].includes(selection)?selection:'best'
 const plan=result[mode]
 if(mode==='baseline'&&!result.straight)throw Error('The card does not fit in its original orientation. Select Best split or grid to try a quarter turn.')
 const last=!!tail && plan.sheets>1
 const sheet=last?plan.sheets:1
 const count=Math.min(plan.count,job.n-(sheet-1)*plan.count)
 return {result,plan,last,sheet,count,mode}
}
export function cutList(job,plan) {
 const rows=['sheet_kind,repeat_sheets,slot,x_mm,y_mm,width_mm,height_mm,rotation_deg']
 const remainder=job.n%plan.count
 for(const [kind,repeat,total] of [['full',Math.floor(job.n/plan.count),plan.count],['last',remainder?1:0,remainder]]){
   if(!repeat)continue
   let i=0
   for(let p of positions(plan,job.gap)){
     if(i>=total)break
     rows.push([kind,repeat,++i,p.x,p.y,p.w,p.h,p.turn?90:0].join(','))
   }
 }
 return rows.join('\r\n')
}
