import type { MetadataRoute } from "next";
import { createClient } from "@supabase/supabase-js";

const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

export const revalidate = 3600; // 1시간마다 갱신

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data } = await supabase
    .from("memes")
    .select("id")
    .eq("is_published", true);

  const memePages = (data ?? []).map((m) => ({
    url: `${siteUrl}/memes/${m.id}`,
    lastModified: new Date(),
  }));

  return [{ url: siteUrl, lastModified: new Date() }, ...memePages];
}
