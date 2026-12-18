import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import seed from './seed.json';

export const dataDir = process.env.OSTAD_DATA_DIR || path.join(process.cwd(),'data');
export const imageDir = path.join(dataDir,'images');
const dbFile = path.join(dataDir,'professors.json');
function ensure() { fs.mkdirSync(imageDir,{recursive:true,mode:0o700}); }
export function read() {
  ensure();
  try { return JSON.parse(fs.readFileSync(dbFile,'utf8')); }
  catch (error) {
    if (error.code !== 'ENOENT') throw error;
    save(seed); return structuredClone(seed);
  }
}
export function save(records) {
  ensure();
  const temp=path.join(dataDir,'.professors-'+randomUUID()+'.tmp');
  fs.writeFileSync(temp, JSON.stringify(records,null,2),{mode:0o600});
  fs.renameSync(temp,dbFile);
}
function str(value, max=200) { return typeof value==='string' ? value.trim().slice(0,max) : ''; }
function list(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.map(v=>str(v,180)).filter(Boolean))].slice(0,100);
}
function href(value, photo=false) {
  const v=str(value,1000);
  if (!v) return '';
  if (photo && /^\.\/portraits\/[a-zA-Z0-9._-]+$/.test(v)) return v;
  if (photo && /^\/ostad-bank\/admin-panel\/api\/upload\?id=[a-f0-9-]{36}$/.test(v)) return v;
  try { const u=new URL(v); return u.protocol === 'https:' || u.protocol === 'http:' ? u.href : ''; }
  catch { return ''; }
}
export function cleaned(input) {
  const first=str(input.first), last=str(input.last), degree=str(input.degree), field=str(input.field);
  if (!first||!last||!degree||!field) throw new Error('نام، نام خانوادگی، مدرک و رشته الزامی است.');
  const p=input.profile||{};
  const profile={title:str(p.title),gender:p.gender==='woman'?'woman':'man',
    program:str(p.program)||field, role:str(p.role,500), bio:str(p.bio,12000),
    photo:href(p.photo,true), office:str(p.office,200), email:str(p.email,200),
    website:href(p.website), teaching:href(p.teaching), research:href(p.research), resume:href(p.resume)};
  const topics=list(p.topics);
  if (topics.length) profile.topics=topics;
  return {first,last,degree,field,courses:list(input.courses),profile,published:input.published===true};
}
export function publicRecords() {
  return read().filter(r=>r.published).map(({id,first,last,degree,field,courses,profile})=>
    [first,last,degree,field,courses,{...profile,id}]);
}
