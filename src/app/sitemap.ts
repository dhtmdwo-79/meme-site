import type { MetadataRoute } from 'next';
import { createClient } from '@supabase/supabase-js';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://todays-meme.vercel.app';

  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: memes } = await supabase
    .from('memes')
    .select('id, updated_at, created_at')
    .eq('is_published', true);

  const memeUrls: MetadataRoute.Sitemap = (memes || []).map((meme) => ({
    url: `${siteUrl}/memes/${meme.id}`,
    lastModified: new Date(meme.updated_at || meme.created_at),
    changeFrequency: 'weekly',
    priority: 0.8,
  }));

  return [
    {
      url: siteUrl,
      lastModified: new Date(),
      changeFrequency: 'daily',
      priority: 1,
    },
    ...memeUrls,
  ];
}