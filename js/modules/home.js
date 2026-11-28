import {request,node,art,safeUrl} from '../core/api-client.js';
import {config} from '../core/config.js';
const $=id=>document.getElementById(id);
$('menu').onclick=()=>{const open=$('navlinks').classList.toggle('open');$('menu').setAttribute('aria-expanded',String(open));};
$('close').onclick=()=>$('detail').close();
$('login').onclick=()=>{
  const login=safeUrl(config.parentLoginUrl);
  if(login){location.assign(login);return;}
  $('dialog-title').textContent='พื้นที่ผู้ปกครอง';
  $('dialog-text').textContent='ระบบบัญชีผู้ปกครองจะเปิดในระยะถัดไป หลังโรงเรียนตรวจสอบใบสมัคร';
  $('detail').showModal();
};
$('env-note').textContent=config.environment==='staging'?'ระบบทดสอบ • ใช้ชื่อและข้อมูลสมมติเท่านั้น':'';
async function load(){
  try {
    const d=await request('catalog');
    $('source').textContent=d.courses.length+' หลักสูตร';
    for(const course of d.courses){
      const card=node('article','','course'),copy=node('div',''),link=node('a','ดูหลักสูตร →','more');
      link.href='course.html?id='+encodeURIComponent(course.id);
      copy.append(node('h3',course.title),node('p',course.description.split(' • ')[0]),link);
      const img=new Image();img.src=art(course);img.alt='';
      card.append(copy,img);$('course-list').append(card);
    }
    for(const a of d.activities){
      const item=node('article','','activity');item.append(node('h3',a.title),node('p',a.body));$('activity-list').append(item);
    }
    if(!d.activities.length)$('activity-list').textContent='ยังไม่มีกิจกรรมที่ประกาศ';
    for(const b of d.branches)$('branch-list').append(node('p',[b.name,b.contact].filter(Boolean).join(' · ')));
    if(!d.branches.length)$('branch-list').textContent='ยังไม่มีข้อมูลติดต่อที่เผยแพร่';
  }catch{$('source').textContent='โหลดข้อมูลโรงเรียนไม่ได้';const retry=node('button','ลองอีกครั้ง','btn outline');retry.onclick=()=>location.reload();$('course-list').append(retry);}
}
load();
