import { z } from "zod";
import { pgTable, serial, text } from "drizzle-orm/pg-core";

// Dummy table to satisfy Drizzle ORM requirements in the template
export const dummy = pgTable("dummy", {
  id: serial("id").primaryKey(),
  name: text("name")
});

// We use local client-side JSON file for storage as requested by user.
// These Zod schemas define the structure of the data inside the user's `loans_data.json` file.

export const paymentSchema = z.object({
  id: z.string(),
  amount: z.number().positive(),
  date: z.string(),
  note: z.string().optional()
});

export const loanSchema = z.object({
  id: z.string(),
  borrowerName: z.string().min(1, "Borrower name is required"),
  borrowerEmail: z.string().email("Invalid email address"),
  principalAmount: z.number().positive(),
  interestRate: z.number().min(0).optional().default(0), // Percentage
  dateGiven: z.string(),
  notes: z.string().optional(),
  payments: z.array(paymentSchema).default([]),
  status: z.enum(["active", "partially_paid", "settled"]).default("active")
});

export type Payment = z.infer<typeof paymentSchema>;
export type Loan = z.infer<typeof loanSchema>;
export type LoanStatus = Loan["status"];

export const loansDataSchema = z.object({
  version: z.number(),
  loans: z.array(loanSchema)
});

export type LoansData = z.infer<typeof loansDataSchema>;

// API request schemas for Mailgun emails sent via backend
export const sendLoanStatementSchema = z.object({
  loan: loanSchema
});

export const sendPaymentReceiptSchema = z.object({
  loan: loanSchema,
  paymentId: z.string()
});
