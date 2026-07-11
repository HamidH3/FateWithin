"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { confirmPayment, completeReading, deleteUser } from "@/actions/admin";
import { Button } from "@/components/ui/Button";

/** Admin mutation buttons — thin client wrappers around server actions. */

function useAction() {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState("");

  function run(action: () => Promise<{ ok: boolean; error?: string }>) {
    setError("");
    start(async () => {
      const result = await action();
      if (!result.ok) setError(result.error ?? "Something went wrong.");
      router.refresh();
    });
  }
  return { pending, error, run };
}

export function ConfirmPaymentButton({ orderId }: { orderId: string }) {
  const { pending, error, run } = useAction();
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        type="button"
        variant="secondary"
        className="!px-4 !py-2 !text-xs"
        disabled={pending}
        onClick={() => run(() => confirmPayment(orderId))}
      >
        {pending ? "Confirming…" : "Mark payment complete"}
      </Button>
      {error && <span role="alert" className="text-xs text-red-800">{error}</span>}
    </span>
  );
}

export function CompleteReadingButton({ orderId }: { orderId: string }) {
  const { pending, error, run } = useAction();
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        type="button"
        variant="secondary"
        className="!px-4 !py-2 !text-xs"
        disabled={pending}
        onClick={() => run(() => completeReading(orderId))}
      >
        {pending ? "Saving…" : "Mark reading complete"}
      </Button>
      {error && <span role="alert" className="text-xs text-red-800">{error}</span>}
    </span>
  );
}

export function DeleteUserButton({ userId, name }: { userId: string; name: string }) {
  const { pending, error, run } = useAction();
  const router = useRouter();
  return (
    <span className="inline-flex flex-col gap-1">
      <Button
        type="button"
        variant="danger"
        className="!px-4 !py-2 !text-xs"
        disabled={pending}
        onClick={() => {
          // Deliberate friction: deleting removes the user, their orders and images.
          if (window.confirm(`Delete ${name} and all their data? This cannot be undone.`)) {
            run(async () => {
              const result = await deleteUser(userId);
              if (result.ok) router.push("/admin");
              return result;
            });
          }
        }}
      >
        {pending ? "Deleting…" : "Delete user"}
      </Button>
      {error && <span role="alert" className="text-xs text-red-800">{error}</span>}
    </span>
  );
}
