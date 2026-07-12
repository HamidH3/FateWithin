import { z } from "zod";
import { ALLOWED_IMAGE_TYPES, MAX_UPLOAD_BYTES } from "./constants";

/** Shared Zod schemas — the single source of truth for input validation
 *  on both the client (react-hook-form) and the server. */

export const registerSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().toLowerCase().email("Please enter a valid email"),
  password: z
    .string()
    .min(8, "Use at least 8 characters")
    .max(128)
    .regex(/[a-zA-Z]/, "Include at least one letter")
    .regex(/[0-9]/, "Include at least one number"),
});
export type RegisterInput = z.infer<typeof registerSchema>;

export const loginSchema = z.object({
  identifier: z.string().trim().min(1, "Enter your email or admin username"),
  password: z.string().min(1, "Enter your password"),
});
export type LoginInput = z.infer<typeof loginSchema>;

export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name").max(100),
  email: z.string().trim().email("Please enter a valid email"),
  message: z.string().trim().min(10, "Tell us a little more").max(2000),
});
export type ContactInput = z.infer<typeof contactSchema>;

export const bookingSchema = z
  .object({
    aboutYou: z
      .string()
      .trim()
      .min(20, "Please share at least a few sentences about yourself")
      .max(3000),
    disclaimerAccepted: z.literal(true, {
      errorMap: () => ({ message: "Please read and accept the disclaimer" }),
    }),
    paymentMethod: z.enum(["PAYPAL", "BANK_TRANSFER", "STRIPE", "WISE", "ZELLE"]),
    uploadId: z.string().min(1, "Please upload a clear photograph first"),
    meetingRequested: z.boolean().default(false),
    meetingRequestedAt: z.string().trim().optional().or(z.literal("")),
  })
  .superRefine((data, ctx) => {
    if (data.meetingRequested && !data.meetingRequestedAt) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["meetingRequestedAt"],
        message: "Please choose a date and time for the online meeting",
      });
    }

    if (data.meetingRequestedAt && Number.isNaN(Date.parse(data.meetingRequestedAt))) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["meetingRequestedAt"],
        message: "Please choose a valid date and time",
      });
    }
  });
export type BookingInput = z.infer<typeof bookingSchema>;

export const profileSchema = z.object({
  name: z.string().trim().min(2).max(100),
  biography: z.string().trim().max(2000).optional().or(z.literal("")),
});
export type ProfileInput = z.infer<typeof profileSchema>;

/** Server-side image validation (type + size). */
export function validateImageFile(file: { type: string; size: number }) {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return "Only JPG, PNG or WEBP images are accepted.";
  }
  if (file.size > MAX_UPLOAD_BYTES) {
    return "Image must be 10MB or smaller.";
  }
  return null;
}
