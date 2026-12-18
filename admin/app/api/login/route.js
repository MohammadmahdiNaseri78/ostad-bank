import { json, login, limited, sameOrigin, verify } from '../../../lib/auth';
export const runtime='nodejs';
export async function POST(request) {
  if (!sameOrigin(request)) return json({error:'درخواست نامعتبر است.'},403);
  if (limited(request)) return json({error:'تعداد تلاش‌ها زیاد است. ۱۰ دقیقه دیگر تلاش کنید.'},429);
  try {
    const {username,password}=await request.json();
    if (!verify(username,password)) return json({error:'نام کاربری یا رمز عبور اشتباه است.'},401);
    return login(request);
  } catch { return json({error:'ورود انجام نشد.'},400); }
}
