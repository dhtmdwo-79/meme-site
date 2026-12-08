import type { Metadata } from "next";
import AdminApp from "@/components/AdminApp";

export const metadata: Metadata = {
  title: "관리자 | 오늘의 밈 사전",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminApp />;
}
