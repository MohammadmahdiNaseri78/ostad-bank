import { json, logout, sameOrigin } from '../../../lib/auth';
export async function POST(request) {
  if (!sameOrigin(request)) return json({error:'درخواست نامعتبر است.'},403);
  return logout(request);
}
