"use server";
import { createClient } from "@/lib/supabase/server";
import { redirect } from "next/navigation";

export async function updatePassword(password: string) {
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect("/login");
  }

  const { error } = await supabase.auth.updateUser({
    password,
  });

  if (error) {
    throw new Error(error.message);
  }

  return { success: true };
}
