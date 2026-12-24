"use client";

import { ArrowRight, KeyRound, Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";
import { DiscordIcon, GitHubIcon, GoogleIcon } from "./provider-icons";

type Method = "google" | "discord" | "github" | "guest" | "password" | "passkey";

export function LoginOptions({ next }: { next: string }) {
  const [pending, setPending] = useState<Method | null>(null);
  const [nickname, setNickname] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  function fail(title: string, description?: string) {
    setPending(null);
    toast.error(title, { description });
  }

  // A full navigation, so the server renders with the new session cookies.
  const done = () => window.location.assign(next);

  async function withProvider(provider: "google" | "discord" | "github") {
    setPending(provider);
    const redirectTo = new URL("/auth/callback", window.location.origin);
    redirectTo.searchParams.set("next", next);
    const { error } = await createClient().auth.signInWithOAuth({ provider, options: { redirectTo: redirectTo.toString() } });
    if (error) fail("That sign-in is not available right now", error.message);
  }

  async function asGuest(e: React.FormEvent) {
    e.preventDefault();
    const name = nickname.trim();
    if (!name) return;
    setPending("guest");
    const { error } = await createClient().auth.signInAnonymously({ options: { data: { full_name: name } } });
    if (error) return fail("Could not join as a guest", error.message);
    done();
  }

  async function withPassword(e: React.FormEvent) {
    e.preventDefault();
    setPending("password");
    const { error } = await createClient().auth.signInWithPassword({ email: email.trim(), password });
    if (error) return fail("Could not sign in", error.message);
    done();
  }

  async function withPasskey() {
    setPending("passkey");
    const { error } = await createClient().auth.signInWithPasskey();
    if (error) return fail("Passkey sign-in did not finish", error.message);
    done();
  }

  const icon = (method: Method, idle: React.ReactNode) => (pending === method ? <Loader2 className="animate-spin" /> : idle);
  const busy = pending !== null;

  return (
    <div className="flex flex-col gap-6">
      <form onSubmit={asGuest}>
        <Label htmlFor="nickname" className="mb-3">
          Play as a guest
        </Label>
        <div className="flex gap-2">
          <Input
            id="nickname"
            value={nickname}
            onChange={(e) => setNickname(e.target.value)}
            placeholder="Your nickname"
            maxLength={40}
            autoComplete="nickname"
            required
          />
          <Button type="submit" size="lg" disabled={busy || !nickname.trim()}>
            {icon("guest", null)}
            Play
            {pending !== "guest" && <ArrowRight />}
          </Button>
        </div>
      </form>

      <div className="flex items-center gap-4 text-sm text-muted-foreground">
        <span className="h-px flex-1 bg-line" />
        or sign in to host and create
        <span className="h-px flex-1 bg-line" />
      </div>

      <div className="grid grid-cols-2 gap-2">
        <Button
          size="lg"
          variant="secondary"
          className="col-span-2 bg-ink text-[#18191b] hover:bg-white"
          onClick={() => withProvider("google")}
          disabled={busy}
        >
          {icon("google", <GoogleIcon />)}
          Continue with Google
        </Button>
        <Button size="lg" variant="secondary" onClick={() => withProvider("discord")} disabled={busy}>
          {icon("discord", <DiscordIcon />)}
          Discord
        </Button>
        <Button size="lg" variant="secondary" onClick={() => withProvider("github")} disabled={busy}>
          {icon("github", <GitHubIcon />)}
          GitHub
        </Button>
        <Button size="lg" variant="outline" className="col-span-2" onClick={withPasskey} disabled={busy}>
          {icon("passkey", <KeyRound />)}
          Use a passkey
        </Button>
      </div>

      <details className="group">
        <summary className="link w-fit cursor-pointer text-sm text-muted-foreground">Sign in with a password</summary>
        <form onSubmit={withPassword} className="mt-4 flex flex-col gap-3">
          <Label htmlFor="email">Email</Label>
          <Input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="username" required />
          <Label htmlFor="password">Password</Label>
          <Input
            id="password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
            required
          />
          <Button type="submit" disabled={busy}>
            {icon("password", null)}
            Sign in
          </Button>
          <p className="text-sm text-muted-foreground">
            No password yet? Sign in another way first, then add one under Sign-in methods in your account menu.
          </p>
        </form>
      </details>
    </div>
  );
}
