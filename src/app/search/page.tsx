import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

interface SearchPageProps {
  searchParams: { q?: string };
}

type SearchPost = {
  id: string;
  slug: string;
  title: string;
  excerpt: string | null;
  published_at: string | null;
  profiles?: {
    display_name: string | null;
    avatar_url: string | null;
  };
};

export default async function SearchPage({ searchParams }: SearchPageProps) {
  const supabase = await createClient();
  const query = searchParams.q || "";

  const escapeRegex = (value: string) =>
    value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

  const highlight = (text: string, term: string) => {
    const trimmedTerm = term.trim();
    if (!trimmedTerm) return text;

    const parts = text.split(new RegExp(`(${escapeRegex(trimmedTerm)})`, "ig"));
    const normalizedTerm = trimmedTerm.toLowerCase();

    return parts.map((part, index) => {
      if (part.toLowerCase() === normalizedTerm) {
        return (
          <mark key={index} className="rounded bg-yellow-200 px-1 text-inherit">
            {part}
          </mark>
        );
      }

      return <span key={index}>{part}</span>;
    });
  };

  let posts: SearchPost[] = [];

  if (query.trim()) {
    const { data } = await supabase
      .from("posts")
      .select(
        `
    id,
    slug,
    title,
    excerpt,
    published_at,
    profiles (
     display_name,
     avatar_url
    )
   `,
      )
      .eq("status", "published")
      .textSearch("search_vector", query, {
        type: "websearch",
        config: "simple",
      })
      .order("published_at", { ascending: false });

    posts = (data || []) as SearchPost[];
  }

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Tìm kiếm</h1>

      <form className="mb-8 flex gap-2">
        <input
          type="text"
          name="q"
          defaultValue={query}
          placeholder="Tìm kiếm bài viết..."
          className="flex-1 rounded-md border border-gray-300 px-4 py-2"
        />
        <button
          type="submit"
          className="rounded-md bg-blue-600 px-6 py-2 text-white hover:bg-blue-700"
        >
          Tìm kiếm
        </button>
      </form>

      {query.trim() && (
        <>
          {posts.length > 0 ? (
            <>
              <p className="mb-6 text-gray-600">
                Tìm thấy {posts.length} kết quả cho "{query}"
              </p>
              <div className="space-y-6">
                {posts.map((post) => (
                  <article
                    key={post.id}
                    className="rounded-lg border border-gray-200 bg-white p-6 shadow"
                  >
                    <Link href={`/posts/${post.slug}`}>
                      <h2 className="text-2xl font-semibold transition-colors hover:text-blue-600">
                        {highlight(post.title, query)}
                      </h2>
                    </Link>

                    {post.excerpt && (
                      <p className="mt-2 text-gray-600">
                        {highlight(post.excerpt, query)}
                      </p>
                    )}

                    <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                      <span>
                        Bởi {post.profiles?.display_name || "Ẩn danh"}
                      </span>
                      <span>•</span>
                      <span>
                        {post.published_at
                          ? new Date(post.published_at).toLocaleDateString(
                              "vi-VN",
                            )
                          : "Chưa xuất bản"}
                      </span>
                    </div>

                    <Link
                      href={`/posts/${post.slug}`}
                      className="mt-4 inline-block text-blue-600 hover:text-blue-500"
                    >
                      Đọc tiếp →
                    </Link>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="rounded-lg bg-gray-50 py-12 text-center">
              <p className="text-gray-500">
                Không tìm thấy bài viết nào khớp với "{query}"
              </p>
            </div>
          )}
        </>
      )}
    </main>
  );
}
