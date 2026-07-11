"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileInput } from "@/lib/validations";
import { updateProfile } from "@/actions/orders";
import { Input, Textarea } from "@/components/ui/Field";
import { Button } from "@/components/ui/Button";

/** Edit the customer's name and biography via a server action. */
export function ProfileForm({ name, biography }: { name: string; biography: string }) {
  const [status, setStatus] = useState<"idle" | "saved" | "error">("idle");
  const [serverError, setServerError] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues: { name, biography },
  });

  async function onSubmit(values: ProfileInput) {
    setStatus("idle");
    setServerError("");
    const result = await updateProfile(values);
    if (result.ok) {
      setStatus("saved");
    } else {
      setServerError(result.error);
      setStatus("error");
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
      <Input
        id="profile-name"
        label="Name"
        autoComplete="name"
        error={errors.name?.message}
        {...register("name")}
      />
      <Textarea
        id="profile-bio"
        label="Biography"
        placeholder="A little about you — kept private, shared only with your reader."
        error={errors.biography?.message}
        {...register("biography")}
      />
      {serverError && <p role="alert" className="text-sm text-red-800">{serverError}</p>}
      {status === "saved" && (
        <p role="status" className="text-sm text-emerald-800">Profile saved.</p>
      )}
      <Button type="submit" variant="secondary" disabled={isSubmitting}>
        {isSubmitting ? "Saving…" : "Save changes"}
      </Button>
    </form>
  );
}
