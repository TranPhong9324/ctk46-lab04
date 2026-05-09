import { createClient } from "@/lib/supabase/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { CommentForm } from "@/components/posts/comment-form";
import { RealtimeComments } from "@/components/posts/realtime-comments";
import { LikeButton } from "@/components/posts/like-button";

interface PostPageProps {
  params: { slug: string };
}

export async function generateMetadata({
  params,
}: PostPageProps): Promise<Metadata> {
  const supabase = await createClient();

  const { data: post } = await supabase
    .from("posts")
    .select("title, excerpt")
    .eq("slug", params.slug)
    .eq("status", "published")
    .single();

  return {
    title: post?.title || "Bài viết",
    description: post?.excerpt || "",
  };
}

export default async function PostPage({ params }: PostPageProps) {
  const supabase = await createClient();

  // Fetch post
  const { data: post, error } = await supabase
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
    .eq("slug", params.slug)
    .eq("status", "published")
    .single();

  if (error || !post) {
    notFound();
  }

  // Fetch comments
  const { data: comments } = await supabase
    .from("comments")
    .select(
      `
   *,
   profiles (
    display_name,
    avatar_url
   )
  `,
    )
    .eq("post_id", post.id)
    .order("created_at", { ascending: true });

  // Check if user is logged in
  const {
    data: { user },
  } = await supabase.auth.getUser();

  return (
    <main className="mx-auto max-w-3xl px-4 py-8">
      <article>
        <header className="mb-8">
          <h1 className="mb-4 text-4xl font-bold">{post.title}</h1>

          <div className="flex flex-wrap items-center gap-4 text-gray-500">
            <span>Bởi {post.profiles?.display_name || "Ẩn danh"}</span>
            <span>•</span>
            <time>
              {post.published_at
                ? new Date(post.published_at).toLocaleDateString("vi-VN", {
                    year: "numeric",
                    month: "long",
                    day: "numeric",
                  })
                : ""}
            </time>
            <LikeButton postId={post.id} />
          </div>
        </header>

        <div className="prose prose-lg max-w-none space-y-4">
          {post.content?.split("\n").map((paragraph, index) => (
            <p key={index} className="text-gray-800">
              {paragraph}
            </p>
          ))}
        </div>
      </article>

      {/* Comments Section */}
      <section className="border-t pt-8">
        <h2 className="mb-6 text-2xl font-bold">
          Bình luận ({comments?.length || 0})
        </h2>

        {user ? (
          <div className="mb-8">
            <CommentForm postId={post.id} />
          </div>
        ) : (
          <p className="mb-8 text-gray-500">
            <a href="/login" className="text-blue-600 hover:text-blue-500">
              Đăng nhập
            </a>{" "}
            để bình luận.
          </p>
        )}

        <RealtimeComments postId={post.id} initialComments={comments || []} />
      </section>
    </main>
  );
}
