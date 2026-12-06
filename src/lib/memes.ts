export type Meme = {
  id: number;
  title: string;
  category: string;
  summary: string | null;
  difficulty: "안전" | "주의" | "금지" | null;
  trend_status: "떡상 중" | "절정" | "끝물" | null;
  search_ratio_20s_vs_40s: number | null;
  shorts_url: string | null;
  reels_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export const CATEGORIES = ["전체", "유행어", "챌린지", "음원", "먹거리", "기타"] as const;

// 카테고리별 포인트 색 (스티커 느낌)
const CATEGORY_BG: Record<string, string> = {
  유행어: "bg-[#ffb3d9]",
  챌린지: "bg-[#c6ff3d]",
  음원: "bg-[#9bd7ff]",
  먹거리: "bg-[#ffc27a]",
  기타: "bg-[#d4b8ff]",
};
export function categoryBg(category: string): string {
  return CATEGORY_BG[category] ?? "bg-white";
}

export const TREND_BADGE: Record<string, { label: string; className: string }> = {
  "떡상 중": { label: "🔥 떡상 중", className: "bg-[#ff4d4d] text-white" },
  절정: { label: "⚡ 절정", className: "bg-[#ffd400] text-black" },
  끝물: { label: "🍂 끝물", className: "bg-white text-black" },
};

export const DIFFICULTY_ORDER = ["안전", "주의", "금지"] as const;

export const DIFFICULTY_INFO: Record<
  string,
  { emoji: string; label: string; desc: string; className: string }
> = {
  안전: {
    emoji: "🟢",
    label: "안전",
    desc: "40대가 써도 어색하지 않아요. 편하게 써보세요.",
    className: "bg-[#6dff9c]",
  },
  주의: {
    emoji: "🟡",
    label: "주의",
    desc: "상황과 상대를 봐야 해요. 젊은 층 앞에서 억지로 쓰면 어색할 수 있어요.",
    className: "bg-[#ffd400]",
  },
  금지: {
    emoji: "🔴",
    label: "금지",
    desc: "쓰지 않는 게 안전해요. 뜻을 알아두는 것만으로 충분합니다.",
    className: "bg-[#ff4d4d] text-white",
  },
};

// 유튜브 쇼츠/일반 링크 -> 임베드 주소
export function youtubeEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(/(?:shorts\/|watch\?v=|youtu\.be\/)([\w-]{11})/);
  return m ? `https://www.youtube.com/embed/${m[1]}` : null;
}

// 인스타 릴스/게시물 링크 -> 임베드 주소
export function instagramEmbedUrl(url: string | null): string | null {
  if (!url) return null;
  const m = url.match(/instagram\.com\/(reel|reels|p)\/([\w-]+)/);
  if (!m) return null;
  const kind = m[1] === "p" ? "p" : "reel";
  return `https://www.instagram.com/${kind}/${m[2]}/embed`;
}

export function summaryLines(summary: string | null): string[] {
  return (summary ?? "")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);
}
