import Link from "next/link";
import { createClient } from "@/lib/supabase/server";

const POSTS_PER_PAGE = 10;

interface HomePageProps {
  searchParams: { page?: string };
}

export default async function HomePage({ searchParams }: HomePageProps) {
  const supabase = await createClient();

  const currentPage = Math.max(1, parseInt(searchParams.page || "1", 10));
  const offset = (currentPage - 1) * POSTS_PER_PAGE;

  // Fetch total count of published posts
  const { count: totalPosts } = await supabase
    .from("posts")
    .select("id", { count: "exact" })
    .eq("status", "published");

  // Fetch published posts with author info for current page
  const { data: posts, error } = await supabase
    .from("posts")
    .select(
      `
   *,
   profiles (
    display_name,
    avatar_url
   )
  `,
    )
    .eq("status", "published")
    .order("published_at", { ascending: false })
    .range(offset, offset + POSTS_PER_PAGE - 1);

  if (error) {
    console.error("Error fetching posts:", error);
  }

  const totalPages = Math.ceil((totalPosts || 0) / POSTS_PER_PAGE);

  return (
    <main className="mx-auto max-w-4xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Bài viết mới nhất</h1>

      {posts && posts.length > 0 ? (
        <>
          <div className="space-y-6">
            {posts.map((post) => (
              <article
                key={post.id}
                className="rounded-lg border border-gray-200 bg-white p-6 shadow"
              >
                <Link href={`/posts/${post.slug}`}>
                  <h2 className="text-2xl font-semibold transition-colors hover:text-blue-600">
                    {post.title}
                  </h2>
                </Link>

                {post.excerpt && (
                  <p className="mt-2 text-gray-600">{post.excerpt}</p>
                )}

                <div className="mt-4 flex items-center gap-4 text-sm text-gray-500">
                  <span>Bởi {post.profiles?.display_name || "Ẩn danh"}</span>
                  <span>•</span>
                  <span>
                    {post.published_at
                      ? new Date(post.published_at).toLocaleDateString("vi-VN")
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

          {/* Pagination Controls */}
          {totalPages > 1 && (
            <nav className="mt-12 flex items-center justify-center gap-2">
              {currentPage > 1 && (
                <Link
                  href={`/?page=${currentPage - 1}`}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  ← Trang trước
                </Link>
              )}

              {/* Page numbers */}
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map(
                  (page) => (
                    <Link
                      key={page}
                      href={`/?page=${page}`}
                      className={`rounded-md px-3 py-2 text-sm font-medium ${
                        page === currentPage
                          ? "bg-blue-600 text-white"
                          : "border border-gray-300 text-gray-700 hover:bg-gray-50"
                      }`}
                    >
                      {page}
                    </Link>
                  ),
                )}
              </div>

              {currentPage < totalPages && (
                <Link
                  href={`/?page=${currentPage + 1}`}
                  className="rounded-md border border-gray-300 px-3 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
                >
                  Trang sau →
                </Link>
              )}
            </nav>
          )}

          {/* Page info */}
          <p className="mt-6 text-center text-sm text-gray-500">
            Trang {currentPage} / {totalPages}
          </p>
        </>
      ) : (
        <div className="rounded-lg bg-gray-50 py-12 text-center">
          <p className="text-gray-500">Chưa có bài viết nào.</p>
        </div>
      )}
    </main>
  );
}
