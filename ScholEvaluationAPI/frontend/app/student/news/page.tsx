'use client';

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { apiUrl } from "@/lib/api";
import StudentPageShell from "../components/page-shell";

interface NewsItem {
  id: number;
  title: string;
  targeted?: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

function isNewsItem(value: unknown): value is NewsItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;
  return typeof item.id === "number"
    && typeof item.title === "string"
    && (item.targeted === undefined || item.targeted === null || typeof item.targeted === "string")
    && typeof item.content === "string"
    && typeof item.createdAt === "string"
    && typeof item.updatedAt === "string";
}

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "";
  }

  return new Intl.DateTimeFormat("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  }).format(date);
}

export default function StudentNewsPage() {
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    let isActive = true;

    const loadNews = async () => {
      const token = localStorage.getItem("token");
      if (!token) {
        router.replace("/login");
        return;
      }

      try {
        const response = await fetch(apiUrl("/setting/news"), {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        });

        if (response.status === 401 || response.status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("expiration");
          localStorage.removeItem("userType");
          window.dispatchEvent(new Event("auth-change"));
          router.replace("/login");
          return;
        }

        if (!response.ok) {
          throw new Error(`Unable to load news (${response.status}).`);
        }

        const result: unknown = await response.json();
        if (!Array.isArray(result) || !result.every(isNewsItem)) {
          throw new Error("The news list returned an unexpected response.");
        }

        if (isActive) {
          setNews([...result].sort((first, second) =>
            new Date(second.createdAt).getTime() - new Date(first.createdAt).getTime(),
          ));
        }
      } catch (loadError) {
        if (isActive) {
          setError(loadError instanceof Error ? loadError.message : "Unable to load news.");
        }
      } finally {
        if (isActive) {
          setIsLoading(false);
        }
      }
    };

    void loadNews();
    return () => {
      isActive = false;
    };
  }, [router]);

  return (
    <StudentPageShell
      title="School news"
      subtitle="Read the latest announcements and updates from your school."
      backHref="/student"
    >
      {error && (
        <p className="rounded-2xl border border-red-100 bg-red-50 p-4 text-sm text-red-700" role="alert">{error}</p>
      )}
      <section className="rounded-2xl border border-blue-100 bg-white p-5 shadow-xl shadow-blue-100/50 sm:p-6">
        <h2 className="text-lg font-bold text-slate-800">Announcements</h2>
        {isLoading ? (
          <p className="mt-4 text-sm text-slate-500" role="status">Loading news…</p>
        ) : news.length === 0 ? (
          <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm text-slate-500">There are no announcements yet.</p>
        ) : (
          <ul className="mt-4 divide-y divide-blue-100">
            {news.map((item) => (
              <li key={item.id} className="py-5 first:pt-2 last:pb-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3 className="text-lg font-bold text-slate-800">{item.title}</h3>
                  <time dateTime={item.createdAt} className="text-xs font-medium text-slate-500">
                    {formatDate(item.createdAt)}
                  </time>
                </div>
                {item.targeted && (
                  <p className="mt-1 text-xs font-semibold text-indigo-600">For: {item.targeted}</p>
                )}
                <p className="mt-3 whitespace-pre-wrap text-sm leading-6 text-slate-600">{item.content}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </StudentPageShell>
  );
}
