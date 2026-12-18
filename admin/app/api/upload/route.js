import fs from 'node:fs';
import path from 'node:path';
import { randomUUID } from 'node:crypto';
import { authorized, json, sameOrigin, base } from '../../../lib/auth';
import { imageDir, read } from '../../../lib/store';
export const dynamic='force-dynamic';
export async function POST(request) {
  if (!authorized(request)) return json({error:'ابتدا وارد شوید.'},401);
  if (!sameOrigin(request)) return json({error:'درخواست نامعتبر است.'},403);
  try {
    if(Number(request.headers.get('content-length'))>600000) return json({error:'حجم تصویر زیاد است.'},413);
    const bytes=Buffer.from(await request.arrayBuffer());
    if(bytes.length>500000 || bytes.length<16 || bytes.toString('ascii',0,4)!=='RIFF' || bytes.toString('ascii',8,12)!=='WEBP') return json({error:'تصویر WebP معتبر نیست.'},400);
    const id=randomUUID();
    fs.mkdirSync(imageDir,{recursive:true,mode:0o700});
    fs.writeFileSync(path.join(imageDir,id+'.webp'),bytes,{mode:0o600});
    return json({url:base+'/api/upload?id='+id});
  } catch {return json({error:'بارگذاری تصویر ناموفق بود.'},400);}
}
export function GET(request) {
  const id=new URL(request.url).searchParams.get('id')||'';
  if(!/^[a-f0-9-]{36}$/.test(id)) return new Response(null,{status:404});
  try {
    const published=read().some(r=>r.published && r.profile?.photo===base+'/api/upload?id='+id);
    if(!published && !authorized(request)) return new Response(null,{status:404});
    return new Response(fs.readFileSync(path.join(imageDir,id+'.webp')),{headers:{
      'Content-Type':'image/webp','Cache-Control':published?'public, max-age=300':'private, no-store',
      'X-Content-Type-Options':'nosniff'
    }});
  }
  catch {return new Response(null,{status:404});}
}
