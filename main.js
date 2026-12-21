import {proofFor,cutList,defaults} from './layout.mjs'
const $=id=>document.getElementById(id), f=n=>n.toLocaleString('en-US')
const examples=[defaults,{...defaults,a:94,b:55,n:320},{...defaults,w:210,h:297,a:86,b:48,margin:5,gap:2,n:330},{...defaults,w:320,h:450,a:90,b:91,rotate:false,n:104}]
let last=false,job,r,plan
const keys=Object.keys(defaults)
function set(input,mode='best',tail=false){for(const k of keys)if(k==='rotate')$(k).checked=input[k];else $(k).value=input[k];last=tail;$('mode').value=mode;refresh()}
function refresh(){
 $('msg').textContent=''
 try{
 job=Object.fromEntries(keys.map(k=>[k,k==='rotate'?$(k).checked:$(k).valueAsNumber]))
 const {w,h,n,gap,a,b}=job
 const view=proofFor(job,$('mode').value,last)
 r=view.result
 plan=view.plan
 last=view.last
 const {sheet,count}=view
 $('last').disabled=plan.sheets===1;$('last').classList.toggle('active',last);$('first').classList.toggle('active',!last)
 let svg='<svg role="img" aria-label="Sheet '+sheet+' with '+count+' cards" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+w+' '+h+'"><rect width="100%" height="100%" fill="#fff"/>'
 let num=0
 for(let t of plan.sets){
   let ww=t.width+gap,hh=t.height+gap
   let id='p'+Number(t.turn)
   for(let used of [true,false]){
    svg+='<defs><pattern id="'+id+used+'" patternUnits="userSpaceOnUse" width="'+ww+'" height="'+hh+'" x="'+t.x+'" y="'+t.y+'"><rect width="'+t.width+'" height="'+t.height+'" fill="'+(used?(t.turn?'#ff956e':'#3557d5'):'#dbe1e9')+'" stroke="#fff" stroke-width=".44"/></pattern></defs>'
   }
   svg+='<rect x="'+t.x+'" y="'+t.y+'" width="'+(ww*t.cols-gap)+'" height="'+(hh*t.rows-gap)+'" fill="url(#'+id+'false)"/>'
   const take=Math.min(t.cols*t.rows,Math.max(count-num,0)),full=Math.floor(take/t.cols),extra=take%t.cols
   if(full)svg+='<rect x="'+t.x+'" y="'+t.y+'" width="'+(ww*t.cols-gap)+'" height="'+(full*hh-gap)+'" fill="url(#'+id+'true)"/>'
   if(extra)svg+='<rect x="'+t.x+'" y="'+(t.y+full*hh)+'" width="'+(extra*ww-gap)+'" height="'+t.height+'" fill="url(#'+id+'true)"/>'
   if(plan.count<=96)for(let i=0;i<take;i++){
    let x=t.x+(i%t.cols)*ww+t.width/2,y=t.y+Math.floor(i/t.cols)*hh+t.height/2
    svg+='<text x="'+x+'" y="'+y+'" font-size="'+Math.min(w*.042,t.width*.21,t.height*.31)+'" font-family="monospace" fill="'+(t.turn?'#472310':'#fff')+'" text-anchor="middle" dominant-baseline="central">'+String(num+i+1).padStart(2,'0')+'</text>'
   }
   num+=t.cols*t.rows
 }
 $('last').setAttribute('aria-pressed',String(last))
 $('first').setAttribute('aria-pressed',String(!last))
 $('first').disabled=false
 $('proof').innerHTML=svg+'</svg>'
 $('caption').textContent='Sheet '+f(sheet)+' of '+f(plan.sheets)+'   /   '+f(count)+(count===1?' copy':' copies')+'   /   '+w+' × '+h+' mm'
 const cost=r.baseline.sheets-plan.sheets
 const row=(a,b)=>'<div class="row"><span>'+a+'</span><b>'+b+'</b></div>'
 let stats='<div class=big style="font-size:'+ (plan.sheets>9999?39:61)+'px">'+f(plan.sheets)+' <span>sheets</span></div><div class="save">'+(cost?'Saves '+f(cost)+' sheet'+(cost>1?'s':'')+' over the original '+r.baseline.count+'-up layout.':(plan.sheets===r.best.sheets?'No extra sheets needed within these layouts.':'Choose the best layout to save '+f(plan.sheets-r.best.sheets)+' sheets.'))+'</div>'
 stats+=row('Cards per sheet',f(plan.count))+row('Last sheet',f(n-(plan.sheets-1)*plan.count)+(n-(plan.sheets-1)*plan.count===1?' card':' cards'))+row('Unused slots',f(plan.count*plan.sheets-n))+row('Paper used', (100*a*b*n/(w*h*plan.sheets)).toFixed(1)+'%')
 stats+='<h2>'+plan.split+'</h2><div class="quiet">'+plan.sets.map(t=>t.cols+' across × '+t.rows+' down at '+t.width+' × '+t.height+' mm').join('<br>')+'</div>'
 if(r.grid.sheets>r.best.sheets&&plan===r.best)stats+='<p class=quiet>The best uniform grid needs '+f(r.grid.sheets)+' sheets. Mixing directions saves another '+f(r.grid.sheets-plan.sheets)+'.</p>'
 $('report').innerHTML=stats;$('share').disabled=$('print').disabled=$('download').disabled=false
 }catch(err){
 $('first').disabled=$('last').disabled=true
 $('proof').replaceChildren();$('caption').textContent='Check the order'
 $('report').innerHTML='<p class=error></p>';$('report').firstChild.textContent=err.message
 $('share').disabled=$('print').disabled=$('download').disabled=true
 }
}
$('spec').onsubmit=e=>e.preventDefault()
$('spec').oninput=()=>{ $('example').selectedIndex=-1;refresh() }
$('mode').onchange=refresh
$('example').onchange=()=>set(examples[$('example').selectedIndex])
$('last').onclick=()=>{last=true;refresh()}
$('first').onclick=()=>{last=false;refresh()}
$('print').onclick=()=>window.print()
$('share').onclick=async()=>{
 const u=new URL(location.href);u.hash=new URLSearchParams({...job,mode:$('mode').value,side:last?'last':'first'})
 try{await navigator.clipboard.writeText(u.href);$('msg').textContent='Setup link copied.'}
 catch{prompt('Copy this setup link',u.href)}
}
$('download').onclick=()=>{
 const url=URL.createObjectURL(new Blob([cutList(job,plan)],{type:'text/csv'}))
 let a=document.createElement('a');a.download='print-fold-'+job.n+'.csv';a.href=url;a.click();setTimeout(()=>URL.revokeObjectURL(url),5000)
}
function restore(){
let start={...defaults},params=new URLSearchParams(location.hash.slice(1))
for(let k of keys)if(params.has(k))start[k]=k==='rotate'?params.get(k)==='true':Number(params.get(k))
set(start,['grid','baseline'].includes(params.get('mode'))?params.get('mode'):'best',params.get('side')==='last')
$('example').selectedIndex=location.hash?-1:0
}
window.addEventListener('hashchange',restore)
restore()
