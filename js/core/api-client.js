import {config} from './config.js';
export async function request(action,data) {
  const url = new URL(config.apiUrl,document.baseURI);
  if (!config.apiUrl || (config.environment==='production' && url.protocol!=='https:')) throw Error('NOT_CONFIGURED');
  const options={credentials:'omit',cache:'no-store',redirect:'follow'};
  if (data) {
    options.method='POST';
    options.headers={'Content-Type':'text/plain;charset=UTF-8'};
    options.body=JSON.stringify({v:1,environment:config.environment,action,data});
  } else {
    url.searchParams.set('v','1');url.searchParams.set('action',action);
    url.searchParams.set('environment',config.environment);
  }
  const res=await fetch(url,options);
  if (!res.ok) throw Error('UNAVAILABLE');
  const body=await res.json();
  if (!body.ok) throw Error(body.error);
  if (action==='catalog' && body.data.environment!==config.environment) throw Error('ENVIRONMENT_MISMATCH');
  return body.data;
}
export function node(tag,value,className) {
  const el=document.createElement(tag);el.textContent=value;if(className) el.className=className;return el;
}
export function safeUrl(value) {
  try {const u=new URL(value);return u.protocol==='https:' && !u.username && !u.password ? u.href : '';} catch {return '';}
}
export function art(c) {
  const names=['junior','senior','idektep'];
  if(safeUrl(c.imageUrl))return safeUrl(c.imageUrl);
  return names.includes(c.category)?'assets/'+c.category+'.webp':'assets/logo.png';
}
