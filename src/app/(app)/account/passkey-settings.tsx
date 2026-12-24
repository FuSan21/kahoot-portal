"use client";

import { KeyRound, Loader2, Trash2 } from "lucide-react";
import { useCallback, useEffect, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

type Passkey = { id: string; friendly_name?: string; created_at: string };

const dateFormat = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeZone: "Asia/Dhaka" });

export function PasskeySettings() {
  const [passkeys, setPasskeys] = useState<Passkey[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [pending, setPending] = useState<string | null>(null);

  const load = useCallback(async () => {
    const { data, error } = await createClient().auth.passkey.list();
    setLoadError(error?.message ?? null);
    if (data) setPasskeys(data);
  }, []);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect -- state is only set after the request resolves
    void load();
  }, [load]);

  async function add() {
    setPending("add");
    const { error } = await createClient().auth.registerPasskey();
    if (error) toast.error("The passkey was not added", { description: error.message });
    else {
      toast.success("Passkey added");
      await load();
    }
    setPending(null);
  }

  async function remove(id: string) {
    setPending(id);
    const { error } = await createClient().auth.passkey.delete({ passkeyId: id });
    if (error) toast.error("The passkey was not removed", { description: error.message });
    else await load();
    setPending(null);
  }

  return (
    <section className="card p-6" aria-labelledby="passkeys-heading">
      <h2 id="passkeys-heading" className="text-2xl">
        Passkeys
      </h2>
      <p className="mt-2 text-[15px] text-muted-foreground">Sign in with your fingerprint, face or device PIN.</p>

      <div className="my-6">
        {loadError ? (
          <p role="alert" className="text-sm text-ember">
            Could not load your passkeys: {loadError}
          </p>
        ) : passkeys === null ? (
          <p className="text-sm text-muted-foreground">Loading passkeys</p>
        ) : passkeys.length === 0 ? (
          <p className="text-sm text-muted-foreground">You have no passkeys yet.</p>
        ) : (
          <ul className="divide-y divide-line">
            {passkeys.map((p) => {
              const name = p.friendly_name || "Passkey";
              return (
                <li key={p.id} className="flex items-center gap-3 py-3">
                  <KeyRound className="size-4 text-muted-foreground" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium">{name}</p>
                    <p className="text-sm text-muted-foreground">Added {dateFormat.format(new Date(p.created_at))}</p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={`Remove ${name}`}
                    onClick={() => remove(p.id)}
                    disabled={pending !== null}
                  >
                    {pending === p.id ? <Loader2 className="animate-spin" /> : <Trash2 />}
                  </Button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <Button onClick={add} disabled={pending !== null}>
        {pending === "add" ? <Loader2 className="animate-spin" /> : <KeyRound />}
        Add a passkey
      </Button>
    </section>
  );
}
