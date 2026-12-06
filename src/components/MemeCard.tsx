import Link from "next/link";
import { DIFFICULTY_INFO, TREND_BADGE, categoryBg, summaryLines, type Meme } from "@/lib/memes";

export default function MemeCard({ meme }: { meme: Meme }) {
  const trend = meme.trend_status ? TREND_BADGE[meme.trend_status] : null;
  const diff = meme.difficulty ? DIFFICULTY_INFO[meme.difficulty] : null;
  const first = summaryLines(meme.summary)[0];

  return (
    <Link
      href={`/memes/${meme.id}`}
      className={`group flex flex-col rounded-3xl border-2 border-black p-5 shadow-[5px_5px_0_0_#111] transition hover:-translate-x-0.5 hover:-translate-y-1 hover:shadow-[8px_8px_0_0_#111] ${categoryBg(meme.category)}`}
    >
      <div className="mb-4 flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className="rounded-full border-2 border-black bg-white px-3 py-1">{meme.category}</span>
        {trend && (
          <span className={`rounded-full border-2 border-black px-3 py-1 ${trend.className}`}>
            {trend.label}
          </span>
        )}
      </div>

      <h2 className="text-2xl font-black leading-tight tracking-tight">{meme.title}</h2>
      {first && (
        <p className="mt-3 line-clamp-2 text-sm font-medium leading-relaxed text-black/70">{first}</p>
      )}

      <div className="mt-5 flex items-center justify-between border-t-2 border-black pt-3 text-sm font-bold">
        <span>{diff ? `${diff.emoji} 아재 판독 · ${diff.label}` : "아재 판독 준비 중"}</span>
        <span className="transition group-hover:translate-x-1">→</span>
      </div>
    </Link>
  );
}
