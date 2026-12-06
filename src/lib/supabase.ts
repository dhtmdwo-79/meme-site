import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 환경변수가 없으면 null (페이지에서 안내 문구를 보여준다)
export const supabase =
  url && key ? createClient(url, key, { auth: { persistSession: false } }) : null;
