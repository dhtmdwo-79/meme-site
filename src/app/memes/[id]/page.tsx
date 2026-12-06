import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getPublishedMeme } from "@/lib/data";
import {
  DIFFICULTY_INFO,
  DIFFICULTY_ORDER,
  TREND_BADGE,
  categoryBg,
  instagramEmbedUrl,
  summaryLines,
  youtubeEmbedUrl,
} from "@/lib/memes";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const meme = await getPublishedMeme(Number((await params).id));
  if (!meme) return { title: "밈을 찾을 수 없어요" };
  const first = summaryLines(meme.summary)[0] ?? "";
  return {
    title: `${meme.title} 뜻과 유래 3줄 요약 | 오늘의 밈 사전`,
    description: first,
    openGraph: { title: `${meme.title} 뜻과 유래 3줄 요약`, description: first },
  };
}

async function MemeContent({ params }: { params: Promise<{ id: string }> }) {
  const meme = await getPublishedMeme(Number((await params).id));
  if (!meme) notFound();

  const trend = meme.trend_status ? TREND_BADGE[meme.trend_status] : null;
  const diff = meme.difficulty ? DIFFICULTY_INFO[meme.difficulty] : null;
  const lines = summaryLines(meme.summary);
  const yt = youtubeEmbedUrl(meme.shorts_url);
  const ig = instagramEmbedUrl(meme.reels_url);

  return (
    <main className="mx-auto w-full max-w-2xl px-4 pb-20 pt-8">
      <Link
        href="/"
        className="inline-block rounded-full border-2 border-black bg-white px-4 py-1.5 text-sm font-bold shadow-[3px_3px_0_0_#111] transition hover:-translate-y-0.5"
      >
        ← 목록으로
      </Link>

      <section
        className={`mt-6 rounded-3xl border-2 border-black p-6 shadow-[6px_6px_0_0_#111] sm:p-8 ${categoryBg(meme.category)}`}
      >
        <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
          <span className="rounded-full border-2 border-black bg-white px-3 py-1">{meme.category}</span>
          {trend && (
            <span className={`rounded-full border-2 border-black px-3 py-1 ${trend.className}`}>
              {trend.label}
            </span>
          )}
        </div>
        <h1 className="mt-4 text-4xl font-black leading-tight tracking-tighter sm:text-5xl">
          {meme.title}
        </h1>
      </section>

      {diff && (
        <section className="mt-6 rounded-3xl border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#111]">
          <p className="text-xs font-black tracking-widest text-black/50">아재 판독기</p>
          <div className="mt-3 grid grid-cols-3 gap-2">
            {DIFFICULTY_ORDER.map((level) => {
              const on = level === meme.difficulty;
              const info = DIFFICULTY_INFO[level];
              return (
                <div
                  key={level}
                  className={`rounded-xl border-2 border-black py-3 text-center text-sm font-black transition ${
                    on ? `${info.className} -translate-y-1 shadow-[3px_3px_0_0_#111]` : "bg-white text-black/30"
                  }`}
                >
                  {info.emoji} {info.label}
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-sm font-medium leading-relaxed">{diff.desc}</p>
        </section>
      )}

      <section className="mt-10">
        <h2 className="mb-4 text-2xl font-black tracking-tight">
          3줄 컷 <span className="text-[#ff7ac6]">✂</span>
        </h2>
        <ol className="space-y-3">
          {lines.map((line, i) => (
            <li
              key={i}
              className="flex gap-4 rounded-2xl border-2 border-black bg-white p-4 shadow-[4px_4px_0_0_#111]"
            >
              <span className="text-3xl font-black leading-none text-[#ff7ac6]">{i + 1}</span>
              <span className="pt-0.5 font-medium leading-relaxed">{line}</span>
            </li>
          ))}
        </ol>
      </section>

      {(yt || ig) && (
        <section className="mt-10">
          <h2 className="mb-4 text-2xl font-black tracking-tight">직접 보기 ▶</h2>
          <div className="grid gap-5 sm:grid-cols-2">
            {yt && (
              <iframe
                src={yt}
                title={`${meme.title} 유튜브 쇼츠`}
                className="aspect-[9/16] w-full rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0_0_#111]"
                allow="accelerometer; encrypted-media; picture-in-picture"
                allowFullScreen
                loading="lazy"
              />
            )}
            {ig && (
              <iframe
                src={ig}
                title={`${meme.title} 인스타그램 릴스`}
                className="aspect-[9/16] w-full rounded-2xl border-2 border-black bg-white shadow-[4px_4px_0_0_#111]"
                allowFullScreen
                loading="lazy"
              />
            )}
          </div>
        </section>
      )}
    </main>
  );
}

export default function MemePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <Suspense fallback={<p className="p-10 text-center text-stone-400">불러오는 중...</p>}>
      <MemeContent params={params} />
    </Suspense>
  );
}
