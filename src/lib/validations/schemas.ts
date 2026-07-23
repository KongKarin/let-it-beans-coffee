import { z } from "zod";

export const signUpSchema = z.object({
  name: z
    .string()
    .min(1, { message: "Name is required" })
    .max(100, { message: "Name must be at most 100 characters long" }),
  email: z
    .string()
    .email({ message: "Invalid email address" })
    .max(100, { message: "Email must be at most 100 characters long" }),
  password: z
    .string()
    .min(6, { message: "Password must be at least 6 characters long" })
    .max(100, { message: "Password must be at most 100 characters long" }),
});

export const cartItemSchema = z.object({
  variantId: z.string().min(1, { message: "Invalid variant ID format" }),
  quantity: z
    .number()
    .int({ message: "Quantity must be an integer" })
    .min(1, { message: "Quantity must be at least 1" })
    .default(1),
});

export const updateCartItemSchema = z.object({
  quantity: z
    .number()
    .int({ message: "Quantity must be an integer" })
    .min(1, { message: "Quantity must be at least 1" }),
});

export const adminOrderActionSchema = z.object({
  action: z.enum(["confirm", "reject", "ship"], {
    message: "Invalid action. Must be 'confirm', 'reject', or 'ship'",
  }),
  trackingCode: z.string().optional(),
});
