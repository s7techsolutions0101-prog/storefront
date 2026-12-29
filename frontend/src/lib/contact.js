// Client-safe validation shared by the contact and newsletter forms and their server handlers.
import { z } from "zod";
export const contactSchema = z.object({
    name: z.string().trim().min(2, "Please enter your name").max(100, "Name is too long"),
    email: z.string().trim().email("Please enter a valid email address").max(255),
    phone: z
        .string()
        .trim()
        .max(20, "Phone number is too long")
        .regex(/^[0-9+()\-\s]*$/, "Phone number can only contain digits, spaces and + ( ) -"),
    subject: z.string().trim().min(2, "Please add a subject").max(150, "Subject is too long"),
    message: z
        .string()
        .trim()
        .min(10, "Please write at least 10 characters")
        .max(2000, "Message is too long (2000 characters at most)"),
    // Hidden field a person leaves empty.
    website: z.string().max(200).optional(),
});
export const newsletterSchema = z.object({
    email: z.string().trim().toLowerCase().email("Please enter a valid email address").max(255),
});
