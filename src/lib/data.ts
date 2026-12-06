import { cacheLife } from "next/cache";
import { supabase } from "@/lib/supabase";
import type { Meme } from "@/lib/memes";

// 발행된 밈 목록 (몇 분 단위로 캐시)
export async function getPublishedMemes(
  category: string,
): Promise<{ memes: Meme[]; error: string | null }> {
  "use cache";
  cacheLife("minutes");

  if (!supabase) {
    return {
      memes: [],
      error: "Supabase 설정(.env.local)을 찾을 수 없어요. 파일을 만든 뒤 서버를 다시 켜 주세요.",
    };
  }
  let query = supabase
    .from("memes")
    .select("*")
    .eq("is_published", true)
    .order("updated_at", { ascending: false });
  if (category !== "전체") query = query.eq("category", category);
  const { data, error } = await query;
  if (error) return { memes: [], error: `데이터를 불러오지 못했어요: ${error.message}` };
  return { memes: (data ?? []) as Meme[], error: null };
}

// 발행된 밈 1개
export async function getPublishedMeme(id: number): Promise<Meme | null> {
  "use cache";
  cacheLife("minutes");

  if (!supabase || !Number.isInteger(id)) return null;
  const { data } = await supabase
    .from("memes")
    .select("*")
    .eq("id", id)
    .eq("is_published", true)
    .maybeSingle();
  return (data as Meme | null) ?? null;
}
