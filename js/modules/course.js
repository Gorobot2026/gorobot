import {request,node,art,safeUrl} from '../core/api-client.js';
import {config} from '../core/config.js';
const $=id=>document.getElementById(id),form=$('apply'),fields=form.elements;
const courseId=new URLSearchParams(location.search).get('id');
let catalog,kind,requestId=crypto.randomUUID(),pending=false;
$('env-note').textContent=config.environment==='staging'?'ระบบทดสอบ • ใช้ข้อมูลสมมติเท่านั้น':'';
function available(a){
  return (!a.startAt||Date.parse(a.startAt)<=Date.now()) && (!a.endAt||Date.parse(a.endAt)>Date.now());
}
function sessions(){return catalog.classes.filter(c=>c.courseId===courseId);}
function setClasses(){
  fields.classId.replaceChildren(...sessions().filter(c=>c.branchId===fields.branchId.value).map(c=>new Option(c.name+' · '+c.schedule,c.id)));
}
function openForm(a){
  if(pending)return;
  if(!available(a)){location.reload();return;}
  kind=a.kind;
  $('application').hidden=false;form.hidden=false;$('feedback').textContent='';
  $('form-title').textContent=a.label+' • '+catalog.courses.find(c=>c.id===courseId).title;
  fields.branchId.replaceChildren(...catalog.branches.filter(b=>sessions().some(c=>c.branchId===b.id)).map(b=>new Option(b.name,b.id)));
  setClasses();fields.parentName.focus();$('application').scrollIntoView();
}
function render(c){
  document.title=c.title+' | Go Robot';const view=$('details');view.replaceChildren();
  const hero=node('div','','course-detail'),copy=node('div',''),img=new Image();img.src=art(c);img.alt='ภาพประกอบหลักสูตร '+c.title;
  copy.append(node('h1',c.title),node('p',c.description));hero.append(copy,img);view.append(hero);
  const facts=node('dl','','facts');
  for(const [label,value] of [['ระดับการเรียน',c.level],['ช่วงอายุ',c.ages],['สิ่งที่นักเรียนจะได้รับ',c.outcomes],['ค่าเรียน',c.price!==''?c.price+' บาท':'สอบถามโรงเรียน']]){
    const group=node('div','');group.append(node('dt',label),node('dd',value||'รอประกาศ'));facts.append(group);
  }
  view.append(facts,node('h2','สาขาและตารางเรียน'));
  for(const cl of sessions()){
    const b=catalog.branches.find(b=>b.id===cl.branchId);view.append(node('p',b.name+' · '+cl.name+' · '+cl.schedule,'session'));
  }
  if(!sessions().length)view.append(node('p','ยังไม่มีรอบเรียนที่ประกาศ'));
  const actions=node('div','','actions');
  for(const a of catalog.actions.filter(a=>a.courseId===courseId&&available(a))){
    const count=actions.childElementCount;
    if(a.targetUrl && safeUrl(a.targetUrl)){const l=node('a',a.label,'btn primary');l.href=safeUrl(a.targetUrl);actions.append(l);}
    else if(!a.targetUrl && sessions().length){const b=node('button',a.label,'btn '+(a.kind==='trial'?'outline':'primary'));b.onclick=()=>openForm(a);actions.append(b);}
    if(a.endAt && actions.childElementCount>count){
      const control=actions.lastElementChild;
      const expire=()=>{const remaining=Date.parse(a.endAt)-Date.now();if(remaining<=0)control.remove();else setTimeout(expire,Math.min(remaining,2147483647));};
      expire();
    }
  }
  view.append(actions);
}
fields.branchId.onchange=setClasses;
form.onsubmit=async e=>{
  e.preventDefault();if(pending)return;
  const data={...Object.fromEntries(new FormData(form)),kind,courseId,requestId};
  pending=true;const controls=[...fields].filter(f=>f.tagName!=='FIELDSET');
  controls.forEach(f=>f.disabled=true);$('feedback').textContent='กำลังส่งใบสมัคร…';
  try{
    const r=await request('apply',data);form.hidden=true;
    $('feedback').textContent='ได้รับใบสมัครแล้ว • รอเจ้าหน้าที่ตรวจสอบ (Pending) • เลขอ้างอิง '+r.id;
    $('feedback').focus();form.reset();requestId=crypto.randomUUID();
  }catch(err){
    const messages={CLOSED:'ปิดรับสมัครแล้ว กรุณากลับไปเลือกหลักสูตร',INVALID_CLASS:'รอบเรียนนี้ไม่เปิดรับแล้ว กรุณาโหลดหน้าใหม่',INVALID_INPUT:'กรุณาตรวจชื่อ เบอร์โทร อีเมล และวันเกิด',REQUEST_CONFLICT:'ใบสมัครก่อนหน้าอาจถูกบันทึกแล้ว กรุณาติดต่อโรงเรียนก่อนส่งใหม่'};
    $('feedback').textContent=messages[err.message]||'ยังยืนยันการบันทึกไม่ได้ กรุณากดส่งซ้ำด้วยข้อมูลเดิม';
  }finally{controls.forEach(f=>f.disabled=false);pending=false;}
};
async function load(){
  try{catalog=await request('catalog');const c=catalog.courses.find(c=>c.id===courseId);if(c)render(c);else $('details').textContent='ไม่พบหลักสูตรที่เผยแพร่';}
  catch{$('details').textContent='เชื่อมต่อข้อมูลไม่ได้ กรุณาโหลดหน้าใหม่';}
}
load();
