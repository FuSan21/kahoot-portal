"use client";

import { Loader2 } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { createClient } from "@/lib/supabase/client";

const MIN_LENGTH = 10;

export function PasswordForm({ email }: { email: string | null }) {
  const [password, setPassword] = useState("");
  const [pending, setPending] = useState(false);

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setPending(true);
    const { error } = await createClient().auth.updateUser({ password });
    setPending(false);
    if (error) {
      toast.error("The password was not saved", { description: error.message });
      return;
    }
    setPassword("");
    toast.success("Password saved");
  }

  return (
    <section className="card p-6" aria-labelledby="password-heading">
      <h2 id="password-heading" className="text-2xl">
        Password
      </h2>
      {email ? (
        <>
          <p className="mt-2 text-[15px] text-muted-foreground">
            Set or change the password you use with <span className="text-foreground">{email}</span>.
          </p>
          <form onSubmit={save} className="mt-6 flex flex-col gap-3">
            <input type="hidden" name="username" autoComplete="username" value={email} readOnly />
            <Label htmlFor="new-password">New password</Label>
            <Input
              id="new-password"
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              autoComplete="new-password"
              minLength={MIN_LENGTH}
              aria-describedby="password-hint"
              required
            />
            <p id="password-hint" className="text-sm text-muted-foreground">
              At least {MIN_LENGTH} characters.
            </p>
            <Button type="submit" className="self-start" disabled={pending}>
              {pending && <Loader2 className="animate-spin" />}
              Save password
            </Button>
          </form>
        </>
      ) : (
        <p className="mt-2 text-[15px] text-muted-foreground">Your account has no email address, so it cannot use a password.</p>
      )}
    </section>
  );
}
