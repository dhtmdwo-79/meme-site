"use client";
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// 관리자 페이지 전용: 로그인 세션을 브라우저에 저장한다.
export const supabaseBrowser = url && key ? createClient(url, key) : null;
