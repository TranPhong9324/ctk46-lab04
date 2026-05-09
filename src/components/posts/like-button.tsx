"use client";

import { useState, useEffect } from "react";
import { createClient } from "@/lib/supabase/client";

interface LikeButtonProps {
  postId: string;
}

export function LikeButton({ postId }: LikeButtonProps) {
  const supabase = createClient();
  const [isLiked, setIsLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadLikeStatus = async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();

        // Get total likes count
        const { count } = await supabase
          .from("likes")
          .select("id", { count: "exact" })
          .eq("post_id", postId);

        setLikeCount(count || 0);

        if (user) {
          // Check if user liked this post
          const { data } = await supabase
            .from("likes")
            .select("id")
            .eq("post_id", postId)
            .eq("user_id", user.id)
            .single();

          setIsLiked(!!data);
        }
      } finally {
        setLoading(false);
      }
    };

    loadLikeStatus();
  }, [postId, supabase]);

  const handleLike = async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        window.location.href = "/login";
        return;
      }

      if (isLiked) {
        await supabase
          .from("likes")
          .delete()
          .eq("post_id", postId)
          .eq("user_id", user.id);
        setLikeCount((prev) => prev - 1);
      } else {
        await supabase.from("likes").insert({
          post_id: postId,
          user_id: user.id,
        });
        setLikeCount((prev) => prev + 1);
      }

      setIsLiked(!isLiked);
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return <div className="inline-block text-gray-400">Đang tải...</div>;
  }

  return (
    <button
      onClick={handleLike}
      className={`flex items-center gap-2 rounded-md px-3 py-1 text-sm transition-colors ${
        isLiked
          ? "bg-red-100 text-red-600"
          : "bg-gray-100 text-gray-600 hover:bg-gray-200"
      }`}
    >
      <span>{isLiked ? "❤️" : "🤍"}</span>
      <span>{likeCount}</span>
    </button>
  );
}
