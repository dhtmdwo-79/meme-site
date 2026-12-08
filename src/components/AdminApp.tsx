"use client";

import { useEffect, useState } from "react";
import { supabaseBrowser as supabase } from "@/lib/supabaseBrowser";
import { CATEGORIES, categoryBg, type Meme } from "@/lib/memes";

type Filter = "draft" | "published" | "all";

const inputCls =
  "w-full rounded-xl border-2 border-black bg-white px-3 py-2 text-sm font-medium outline-none focus:shadow-[3px_3px_0_0_#111]";
const btnCls =
  "rounded-full border-2 border-black px-4 py-1.5 text-sm font-bold shadow-[3px_3px_0_0_#111] transition hover:-translate-y-0.5 disabled:opacity-40";

export default function AdminApp() {
  const [ready, setReady] = useState(!supabase);
  const [email, setEmail] = useState<string | null>(null);

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => {
      setEmail(data.session?.user.email ?? null);
      setReady(true);
    });
    const { data: sub } = supabase.auth.onAuthStateChange((_e, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  if (!supabase)
    return <Shell>Supabase 설정(.env.local)을 찾을 수 없어요. 서버를 다시 켜 주세요.</Shell>;
  if (!ready) return <Shell>불러오는 중...</Shell>;
  if (!email) return <Login />;
  return <Dashboard email={email} />;
}

function Shell({ children }: { children: React.ReactNode }) {
  return <main className="mx-auto max-w-md px-4 py-20 text-center font-bold">{children}</main>;
}

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e: React.SyntheticEvent) {
    e.preventDefault();
    if (!supabase) return;
    setBusy(true);
    setMsg("");
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) setMsg("로그인에 실패했어요. 이메일과 비밀번호를 확인해 주세요.");
    setBusy(false);
  }

  return (
    <main className="mx-auto max-w-sm px-4 py-20">
      <h1 className="text-3xl font-black tracking-tight">관리자 로그인</h1>
      <div className="mt-6 space-y-3 rounded-3xl border-2 border-black bg-white p-6 shadow-[6px_6px_0_0_#111]">
        <input
          className={inputCls}
          type="email"
          placeholder="이메일"
          autoComplete="username"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          className={inputCls}
          type="password"
          placeholder="비밀번호"
          autoComplete="current-password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && submit(e)}
        />
        <button onClick={submit} disabled={busy || !email || !password} className={`${btnCls} w-full bg-[#c6ff3d]`}>
          {busy ? "확인 중..." : "로그인"}
        </button>
        {msg && <p className="text-sm font-bold text-red-600">{msg}</p>}
      </div>
    </main>
  );
}

function Dashboard({ email }: { email: string }) {
  const [memes, setMemes] = useState<Meme[]>([]);
  const [filter, setFilter] = useState<Filter>("draft");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!supabase) return;
      const { data, error } = await supabase
        .from("memes")
        .select("*")
        .order("updated_at", { ascending: false });
      if (cancelled) return;
      if (error) setError(`불러오기 실패: ${error.message}`);
      else {
        setError("");
        setMemes((data ?? []) as Meme[]);
      }
      setLoading(false);
    })();
    return () => {
      cancelled = true;
    };
  }, [reloadKey]);

  const shown = memes.filter((m) =>
    filter === "all" ? true : filter === "draft" ? !m.is_published : m.is_published,
  );
  const draftCount = memes.filter((m) => !m.is_published).length;

  return (
    <main className="mx-auto max-w-3xl px-4 pb-24 pt-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-black tracking-tight">관리자</h1>
          <p className="text-sm font-medium text-black/60">{email}</p>
        </div>
        <button className={`${btnCls} bg-white`} onClick={() => supabase?.auth.signOut()}>
          로그아웃
        </button>
      </header>

      <nav className="mt-6 flex flex-wrap gap-2">
        {(
          [
            ["draft", `초안 ${draftCount}`],
            ["published", "발행됨"],
            ["all", "전체"],
          ] as [Filter, string][]
        ).map(([k, label]) => (
          <button
            key={k}
            onClick={() => setFilter(k)}
            className={`rounded-full border-2 border-black px-4 py-1.5 text-sm font-bold ${
              filter === k ? "bg-black text-[#c6ff3d]" : "bg-white"
            }`}
          >
            {label}
          </button>
        ))}
        <button
          onClick={() => {
            setLoading(true);
            setReloadKey((k) => k + 1);
          }}
          className="ml-auto text-sm font-bold underline"
        >
          새로고침
        </button>
      </nav>

      {error && <p className="mt-4 rounded-xl bg-red-100 p-3 text-sm font-bold text-red-700">{error}</p>}
      {loading && <p className="mt-6 font-bold text-black/40">불러오는 중...</p>}
      {!loading && !error && shown.length === 0 && (
        <p className="mt-6 rounded-2xl border-2 border-dashed border-black p-8 text-center font-bold">
          여기엔 아무것도 없어요.
        </p>
      )}

      <div className="mt-6 space-y-6">
        {shown.map((m) => (
          <Editor
            key={m.id}
            meme={m}
            onSaved={(next) => setMemes((all) => all.map((x) => (x.id === next.id ? next : x)))}
            onDeleted={(id) => setMemes((all) => all.filter((x) => x.id !== id))}
          />
        ))}
      </div>
    </main>
  );
}

function Editor({
  meme,
  onSaved,
  onDeleted,
}: {
  meme: Meme;
  onSaved: (m: Meme) => void;
  onDeleted: (id: number) => void;
}) {
  const [f, setF] = useState({
    title: meme.title,
    category: meme.category,
    summary: meme.summary ?? "",
    difficulty: meme.difficulty ?? "주의",
    trend_status: meme.trend_status ?? "절정",
    shorts_url: meme.shorts_url ?? "",
    reels_url: meme.reels_url ?? "",
  });
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [confirmDel, setConfirmDel] = useState(false);

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
    setF((p) => ({ ...p, [k]: e.target.value }));

  async function save(publish?: boolean) {
    if (!supabase) return;
    setBusy(true);
    setMsg("");
    const patch = {
      title: f.title.trim(),
      category: f.category,
      summary: f.summary.trim(),
      difficulty: f.difficulty,
      trend_status: f.trend_status,
      shorts_url: f.shorts_url.trim() || null,
      reels_url: f.reels_url.trim() || null,
      is_published: publish === undefined ? meme.is_published : publish,
      updated_at: new Date().toISOString(),
    };
    const { data, error } = await supabase.from("memes").update(patch).eq("id", meme.id).select().maybeSingle();
    if (error) setMsg(`저장 실패: ${error.message}`);
    else if (!data) setMsg("저장되지 않았어요. 관리자 권한(RLS 정책)을 확인해 주세요.");
    else {
      onSaved(data as Meme);
      setMsg(publish === true ? "발행했어요 ✅ (사이트 반영은 몇 분 걸려요)" : publish === false ? "발행을 취소했어요" : "저장했어요");
    }
    setBusy(false);
  }

  async function remove() {
    if (!supabase) return;
    setBusy(true);
    const { error } = await supabase.from("memes").delete().eq("id", meme.id);
    if (error) {
      setMsg(`삭제 실패: ${error.message}`);
      setBusy(false);
    } else onDeleted(meme.id);
  }

  return (
    <section className={`rounded-3xl border-2 border-black p-5 shadow-[5px_5px_0_0_#111] ${categoryBg(f.category)}`}>
      <div className="mb-3 flex flex-wrap items-center gap-2 text-xs font-bold">
        <span className={`rounded-full border-2 border-black px-3 py-1 ${meme.is_published ? "bg-[#6dff9c]" : "bg-white"}`}>
          {meme.is_published ? "발행됨" : "초안"}
        </span>
        {meme.search_ratio_20s_vs_40s != null && (
          <span className="rounded-full border-2 border-black bg-white px-3 py-1">
            젊은층/중장년 검색비 {meme.search_ratio_20s_vs_40s}
          </span>
        )}
        {meme.is_published && (
          <a href={`/memes/${meme.id}`} target="_blank" rel="noreferrer" className="underline">
            사이트에서 보기
          </a>
        )}
      </div>

      <div className="space-y-3">
        <input className={inputCls} value={f.title} onChange={set("title")} placeholder="밈 이름" />
        <div className="grid grid-cols-3 gap-2">
          <select className={inputCls} value={f.category} onChange={set("category")}>
            {CATEGORIES.filter((c) => c !== "전체").map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className={inputCls} value={f.difficulty} onChange={set("difficulty")}>
            {["안전", "주의", "금지"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <select className={inputCls} value={f.trend_status} onChange={set("trend_status")}>
            {["떡상 중", "절정", "끝물"].map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
        </div>
        <textarea
          className={`${inputCls} min-h-28 leading-relaxed`}
          value={f.summary}
          onChange={set("summary")}
          placeholder="3줄 요약 (줄마다 엔터)"
        />
        <input className={inputCls} value={f.shorts_url} onChange={set("shorts_url")} placeholder="유튜브 쇼츠 링크" />
        <input className={inputCls} value={f.reels_url} onChange={set("reels_url")} placeholder="인스타 릴스 링크 (직접 붙여넣기)" />
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button disabled={busy} onClick={() => save()} className={`${btnCls} bg-white`}>
          저장
        </button>
        {meme.is_published ? (
          <button disabled={busy} onClick={() => save(false)} className={`${btnCls} bg-white`}>
            발행 취소
          </button>
        ) : (
          <button disabled={busy} onClick={() => save(true)} className={`${btnCls} bg-[#c6ff3d]`}>
            저장하고 발행
          </button>
        )}
        {confirmDel ? (
          <>
            <button disabled={busy} onClick={remove} className={`${btnCls} ml-auto bg-[#ff4d4d] text-white`}>
              정말 삭제
            </button>
            <button onClick={() => setConfirmDel(false)} className="text-sm font-bold underline">
              취소
            </button>
          </>
        ) : (
          <button onClick={() => setConfirmDel(true)} className="ml-auto text-sm font-bold underline">
            삭제
          </button>
        )}
      </div>
      {msg && <p className="mt-3 text-sm font-bold">{msg}</p>}
    </section>
  );
}
