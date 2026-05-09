import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";
import { ProfileForm } from "@/components/profile/profile-form";

export default async function ProfilePage() {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-8">
      <h1 className="mb-8 text-3xl font-bold">Hồ sơ của tôi</h1>

      <div className="rounded-lg border border-gray-200 bg-white p-6 shadow">
        <p className="mb-4 text-gray-600">Email: {user.email}</p>
        <ProfileForm />
      </div>
    </main>
  );
}
