import { Suspense } from "react";
import Link from "next/link";
import MemeCard from "@/components/MemeCard";
import { getPublishedMemes } from "@/lib/data";
import { CATEGORIES } from "@/lib/memes";

type SP = Promise<{ [key: string]: string | string[] | undefined }>;

const TICKER = ["오늘의 밈", "3줄 요약", "아재 판독기", "써도 될까?", "요즘 뭐가 떴지?"];

async function MemeList({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const raw = Array.isArray(sp.category) ? sp.category[0] : sp.category;
  const category = raw && (CATEGORIES as readonly string[]).includes(raw) ? raw : "전체";
  const { memes, error } = await getPublishedMemes(category);

  return (
    <>
      <nav className="mb-8 flex flex-wrap gap-2.5">
        {CATEGORIES.map((c) => (
          <Link
            key={c}
            href={c === "전체" ? "/" : `/?category=${encodeURIComponent(c)}`}
            className={`rounded-full border-2 border-black px-5 py-2 text-sm font-bold transition ${
              c === category
                ? "bg-black text-[#c6ff3d] shadow-[3px_3px_0_0_#c6ff3d]"
                : "bg-white shadow-[3px_3px_0_0_#111] hover:-translate-y-0.5"
            }`}
          >
            {c}
          </Link>
        ))}
      </nav>

      {error && (
        <p className="rounded-2xl border-2 border-black bg-[#ff4d4d] p-4 text-sm font-bold text-white">
          {error}
        </p>
      )}

      {!error && memes.length === 0 && (
        <div className="rounded-3xl border-2 border-dashed border-black bg-white/60 p-10 text-center">
          <p className="text-3xl">🫥</p>
          <p className="mt-2 font-bold">아직 발행된 밈이 없어요</p>
          <p className="text-sm text-black/60">곧 채워질 예정입니다.</p>
        </div>
      )}

      <div className="grid gap-6 sm:grid-cols-2">
        {memes.map((m) => (
          <MemeCard key={m.id} meme={m} />
        ))}
      </div>
    </>
  );
}

export default function Home({ searchParams }: { searchParams: SP }) {
  const row = [...TICKER, ...TICKER];
  return (
    <>
      <div className="overflow-hidden border-b-2 border-black bg-black py-2 text-[#c6ff3d]">
        <div className="animate-marquee flex w-max gap-8 whitespace-nowrap text-sm font-bold motion-reduce:animate-none">
          {[...row, ...row].map((t, i) => (
            <span key={i}>✦ {t}</span>
          ))}
        </div>
      </div>

      <main className="mx-auto w-full max-w-4xl px-4 pb-20 pt-12">
        <header className="mb-10">
          <span className="inline-block -rotate-2 rounded-full border-2 border-black bg-[#c6ff3d] px-3 py-1 text-xs font-black shadow-[3px_3px_0_0_#111]">
            TODAY&apos;S MEME
          </span>
          <h1 className="mt-4 text-5xl font-black leading-[1.05] tracking-tighter sm:text-7xl">
            오늘의
            <br />
            <span className="relative inline-block">
              <span className="absolute inset-x-0 bottom-1 -z-10 h-4 bg-[#ff7ac6] sm:h-6" />
              밈 사전
            </span>
          </h1>
          <p className="mt-5 max-w-md text-lg font-medium text-black/70">
            요즘 애들 말, 뜻부터 써도 되는지까지 <b className="text-black">3줄 컷</b>으로 끝내드려요.
          </p>
        </header>

        <Suspense fallback={<p className="font-bold text-black/40">불러오는 중...</p>}>
          <MemeList searchParams={searchParams} />
        </Suspense>
      </main>
    </>
  );
}
