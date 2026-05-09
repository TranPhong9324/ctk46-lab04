"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

interface ImageUploadProps {
  onImageUrlChange: (url: string) => void;
}

export function ImageUpload({ onImageUrlChange }: ImageUploadProps) {
  const supabase = createClient();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setLoading(true);
    setError(null);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!user) {
        setError("Bạn cần đăng nhập để upload ảnh");
        return;
      }

      const fileExt = file.name.split(".").pop();
      const fileName = `${Date.now()}.${fileExt}`;
      const filePath = `posts/${user.id}/${fileName}`;

      const { error: uploadError, data } = await supabase.storage
        .from("blog-images")
        .upload(filePath, file);

      if (uploadError) throw uploadError;

      const {
        data: { publicUrl },
      } = supabase.storage.from("blog-images").getPublicUrl(filePath);

      onImageUrlChange(publicUrl);
    } catch (err: any) {
      setError(err.message || "Có lỗi xảy ra khi upload ảnh");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-2">
      {error && (
        <div className="rounded-md bg-red-50 p-2 text-sm text-red-500">
          {error}
        </div>
      )}

      <label className="block">
        <span className="rounded-md bg-blue-600 px-3 py-2 text-sm text-white hover:bg-blue-700 cursor-pointer inline-block">
          {loading ? "Đang upload..." : "Chọn ảnh"}
        </span>
        <input
          type="file"
          accept="image/*"
          onChange={handleFileSelect}
          disabled={loading}
          className="hidden"
        />
      </label>
    </div>
  );
}
