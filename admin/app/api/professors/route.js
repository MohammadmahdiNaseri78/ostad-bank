import { randomUUID } from 'node:crypto';
import { authorized, json, sameOrigin } from '../../../lib/auth';
import { cleaned, read, save } from '../../../lib/store';
export const dynamic='force-dynamic';
export function GET(request) {
  if (!authorized(request)) return json({error:'ابتدا وارد شوید.'},401);
  return json({records:read()});
}
export async function POST(request) {
  if (!authorized(request)) return json({error:'ابتدا وارد شوید.'},401);
  if (!sameOrigin(request)) return json({error:'درخواست نامعتبر است.'},403);
  try {
    const input=await request.json();
    const records=read();
    const index=input.id?records.findIndex(r=>r.id===input.id):-1;
    if(input.id&&index<0) return json({error:'استاد پیدا نشد.'},404);
    const record={id:index<0?randomUUID():records[index].id,...cleaned(input),updatedAt:new Date().toISOString()};
    if(index<0) records.push(record); else records[index]=record;
    save(records);
    return json({records});
  } catch(error) { return json({error:error.message || 'ذخیره انجام نشد.'},400); }
}
export async function DELETE(request) {
  if (!authorized(request)) return json({error:'ابتدا وارد شوید.'},401);
  if (!sameOrigin(request)) return json({error:'درخواست نامعتبر است.'},403);
  const id=new URL(request.url).searchParams.get('id');
  const records=read();
  if (!records.some(r=>r.id===id)) return json({error:'استاد پیدا نشد.'},404);
  const next=records.filter(r=>r.id!==id);
  save(next); return json({records:next});
}
