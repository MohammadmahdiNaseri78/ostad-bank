import { json } from '../../../lib/auth';
import { publicRecords } from '../../../lib/store';
export const dynamic='force-dynamic';
export function GET() { return json(publicRecords()); }
