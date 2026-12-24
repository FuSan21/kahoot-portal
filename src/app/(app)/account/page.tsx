import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { getViewer } from "@/lib/supabase/server";
import { PasskeySettings } from "./passkey-settings";
import { PasswordForm } from "./password-form";

export const metadata: Metadata = { title: "Sign-in methods" };

export default async function AccountPage() {
  const viewer = await getViewer();
  if (!viewer || viewer.isGuest) redirect("/login?next=/account");

  return (
    <div className="pt-14">
      <div className="mb-10">
        <p className="t-eyebrow mb-3">Account</p>
        <h1 className="t-title">Sign-in methods</h1>
      </div>
      <div className="grid gap-6 lg:grid-cols-2">
        <PasskeySettings />
        <PasswordForm email={viewer.email} />
      </div>
    </div>
  );
}
