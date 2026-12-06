'use client';

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import type { FormEvent } from "react";
import { apiUrl } from "@/lib/api";

interface NewsItem {
  id: number;
  title: string;
  targeted: string | null;
  content: string;
  createdAt: string;
  updatedAt: string;
}

interface NewsForm {
  title: string;
  targeted: string;
  content: string;
}

const emptyForm: NewsForm = { title: "", targeted: "", content: "" };
const fieldClassName = "w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-900 focus:border-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-100";

function isNewsItem(value: unknown): value is NewsItem {
  if (!value || typeof value !== "object") {
    return false;
  }

  const item = value as Record<string, unknown>;
  return typeof item.id === "number"
    && typeof item.title === "string"
    && (typeof item.targeted === "string" || item.targeted === null)
    && typeof item.content === "string"
    && typeof item.createdAt === "string"
    && typeof item.updatedAt === "string";
}

async function requestApi(path: string, token: string, init: RequestInit = {}): Promise<unknown> {
  const response = await fetch(apiUrl(path), {
    ...init,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...init.headers,
    },
  });

  if (response.status === 401 || response.status === 403) {
    localStorage.removeItem("token");
    localStorage.removeItem("expiration");
    localStorage.removeItem("userType");
    window.dispatchEvent(new Event("auth-change"));
    window.location.replace("/login/manager");
    throw new Error("Your manager session has expired. Please sign in again.");
  }

  const responseText = await response.text();
  let result: unknown = null;
  if (responseText) {
    try {
      result = JSON.parse(responseText) as unknown;
    } catch {
      result = responseText;
    }
  }

  if (!response.ok) {
    let message = typeof result === "string" ? result : "";
    if (result && typeof result === "object") {
      const details = result as Record<string, unknown>;
      const responseMessage = details.message ?? details.title ?? details.detail;
      if (typeof responseMessage === "string") {
        message = responseMessage;
      } else if (Array.isArray(details.errors)) {
        message = details.errors
          .filter((error): error is string => typeof error === "string")
          .join(" ");
      }
    }
    throw new Error(message || `Request failed (${response.status}).`);
  }

  return result;
}

export default function ManageNewsPage() {
  const router = useRouter();
  const [news, setNews] = useState<NewsItem[]>([]);
  const [form, setForm] = useState<NewsForm>(emptyForm);
  const [editingNewsId, setEditingNewsId] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [deletingNewsId, setDeletingNewsId] = useState<number | null>(null);

  useEffect(() => {
    let isActive = true;

    const loadNews = async () => {
      const token = localStorage.getItem("token");
      if (!token || localStorage.getItem("userType") !== "manager") {
        router.replace("/login/manager");
        return;
      }

      try {
        const result = await requestApi("/setting/news", token);
        if (!Array.isArray(result) || !result.every(isNewsItem)) {
          throw new Error("The news list returned an unexpected response.");
        }
        if (isActive) {
          setNews(result);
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

  const resetForm = () => {
    setForm(emptyForm);
    setEditingNewsId(null);
  };

  const handleEdit = (item: NewsItem) => {
    setForm({
      title: item.title,
      targeted: item.targeted ?? "",
      content: item.content,
    });
    setEditingNewsId(item.id);
    setError(null);
    setNotice(null);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setNotice(null);
    setIsSaving(true);

    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "manager") {
      router.replace("/login/manager");
      setIsSaving(false);
      return;
    }

    const payload = {
      title: form.title.trim(),
      targeted: form.targeted.trim() || null,
      content: form.content.trim(),
    };

    let saved = false;
    try {
      await requestApi(
        editingNewsId === null ? "/setting/news" : `/setting/news/${editingNewsId}`,
        token,
        {
          method: editingNewsId === null ? "POST" : "PUT",
          body: JSON.stringify(payload),
        },
      );
      saved = true;

      const result = await requestApi("/setting/news", token);
      if (!Array.isArray(result) || !result.every(isNewsItem)) {
        throw new Error("The updated news list returned an unexpected response.");
      }
      setNews(result);
      setNotice(editingNewsId === null ? "News added successfully." : "News updated successfully.");
      resetForm();
    } catch (saveError) {
      const message = saveError instanceof Error ? saveError.message : "Unable to save this news item.";
      setError(saved ? `News saved, but the list could not be refreshed: ${message}` : message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (item: NewsItem) => {
    if (!window.confirm(`Delete "${item.title}"? This cannot be undone.`)) {
      return;
    }

    const token = localStorage.getItem("token");
    if (!token || localStorage.getItem("userType") !== "manager") {
      router.replace("/login/manager");
      return;
    }

    setError(null);
    setNotice(null);
    setDeletingNewsId(item.id);
    try {
      await requestApi(`/setting/news/${item.id}`, token, { method: "DELETE" });
      setNews((current) => current.filter((newsItem) => newsItem.id !== item.id));
      if (editingNewsId === item.id) {
        resetForm();
      }
      setNotice("News deleted successfully.");
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Unable to delete this news item.");
    } finally {
      setDeletingNewsId(null);
    }
  };

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="mx-auto max-w-5xl space-y-6">
        <header className="rounded-xl bg-white p-6 shadow-sm">
          <Link href="/manager" className="text-sm font-semibold text-blue-600 hover:text-blue-700">
            ← Manager portal
          </Link>
          <h1 className="mt-2 text-2xl font-bold text-gray-900">Manage news</h1>
          <p className="mt-1 text-sm text-gray-600">Publish news and edit existing announcements.</p>
        </header>

        {error && (
          <p className="rounded-lg border border-red-100 bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>
        )}
        {notice && (
          <p className="rounded-lg border border-green-100 bg-green-50 p-3 text-sm text-green-700" role="status">{notice}</p>
        )}

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">
            {editingNewsId === null ? "Add news" : "Edit news"}
          </h2>
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            <label className="block space-y-1 text-sm font-medium text-gray-700">
              <span>Title</span>
              <input
                type="text"
                required
                value={form.title}
                onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
                className={fieldClassName}
              />
            </label>
            <label className="block space-y-1 text-sm font-medium text-gray-700">
              <span>Audience (optional)</span>
              <input
                type="text"
                value={form.targeted}
                onChange={(event) => setForm((current) => ({ ...current, targeted: event.target.value }))}
                className={fieldClassName}
              />
            </label>
            <label className="block space-y-1 text-sm font-medium text-gray-700">
              <span>Content</span>
              <textarea
                required
                rows={5}
                value={form.content}
                onChange={(event) => setForm((current) => ({ ...current, content: event.target.value }))}
                className={fieldClassName}
              />
            </label>
            <div className="flex flex-wrap gap-3">
              <button
                type="submit"
                disabled={isSaving}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {isSaving ? "Saving…" : editingNewsId === null ? "Publish news" : "Save changes"}
              </button>
              {editingNewsId !== null && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="rounded-lg border border-gray-200 px-4 py-2 text-sm font-semibold text-gray-700 hover:bg-gray-50"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>
        </section>

        <section className="rounded-xl bg-white p-6 shadow-sm">
          <h2 className="text-lg font-semibold text-gray-900">News and announcements</h2>
          {isLoading ? (
            <p className="mt-4 text-sm text-gray-600" role="status">Loading news…</p>
          ) : news.length === 0 ? (
            <p className="mt-4 text-sm text-gray-600">No news has been published yet.</p>
          ) : (
            <ul className="mt-4 divide-y divide-gray-100">
              {news.map((item) => (
                <li key={item.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="font-semibold text-gray-900">{item.title}</h3>
                    {item.targeted && <p className="mt-1 text-xs font-medium text-blue-700">Audience: {item.targeted}</p>}
                    <p className="mt-2 whitespace-pre-wrap text-sm text-gray-700">{item.content}</p>
                    <p className="mt-2 text-xs text-gray-500">
                      Updated {new Date(item.updatedAt).toLocaleDateString()}
                    </p>
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <button
                      type="button"
                      onClick={() => handleEdit(item)}
                      className="w-fit rounded-md border border-gray-200 px-3 py-1.5 text-xs font-semibold text-gray-700 hover:bg-gray-50"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDelete(item)}
                      disabled={deletingNewsId === item.id}
                      className="w-fit rounded-md border border-red-200 px-3 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {deletingNewsId === item.id ? "Deleting…" : "Delete"}
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
