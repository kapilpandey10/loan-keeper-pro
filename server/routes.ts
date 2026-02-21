import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {

  app.post(api.emails.sendLoanStatement.path, async (req, res) => {
    try {
      const input = api.emails.sendLoanStatement.input.parse(req.body);
      
      const { loan } = input;
      const domain = process.env.MAILGUN_DOMAIN;
      const apiKey = process.env.MAILGUN_API_KEY;

      if (!domain || !apiKey) {
        // Return success=false without breaking the frontend flow if secrets are missing
        console.warn("Mailgun secrets missing. Email simulated.");
        return res.status(200).json({ success: false, message: "Mailgun secrets missing. Email simulated." });
      }

      const auth = Buffer.from(`api:${apiKey}`).toString('base64');
      const params = new URLSearchParams({
        from: `Lender Ledger <mailgun@${domain}>`,
        to: loan.borrowerEmail,
        subject: `Loan Statement - ${loan.borrowerName}`,
        text: `Hello ${loan.borrowerName},\n\nThis is a statement for the loan of $${loan.principalAmount} given on ${new Date(loan.dateGiven).toLocaleDateString()}.\n\nThank you!`
      });

      const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params
      });

      if (!response.ok) {
        throw new Error(`Mailgun error: ${await response.text()}`);
      }

      res.status(200).json({ success: true, message: "Email sent" });
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0]?.path?.join('.'),
        });
      }
      res.status(500).json({ message: err instanceof Error ? err.message : String(err) });
    }
  });

  app.post(api.emails.sendPaymentReceipt.path, async (req, res) => {
    try {
      const input = api.emails.sendPaymentReceipt.input.parse(req.body);
      const { loan, paymentId } = input;
      const payment = loan.payments.find(p => p.id === paymentId);

      const domain = process.env.MAILGUN_DOMAIN;
      const apiKey = process.env.MAILGUN_API_KEY;

      if (!domain || !apiKey || !payment) {
        console.warn("Mailgun secrets missing or payment not found.");
        return res.status(200).json({ success: false, message: "Mailgun secrets missing or payment not found. Email simulated." });
      }

      const auth = Buffer.from(`api:${apiKey}`).toString('base64');
      const params = new URLSearchParams({
        from: `Lender Ledger <mailgun@${domain}>`,
        to: loan.borrowerEmail,
        subject: `Payment Receipt - ${loan.borrowerName}`,
        text: `Hello ${loan.borrowerName},\n\nWe received your payment of $${payment.amount} on ${new Date(payment.date).toLocaleDateString()}.\n\nThank you!`
      });

      const response = await fetch(`https://api.mailgun.net/v3/${domain}/messages`, {
        method: "POST",
        headers: {
          "Authorization": `Basic ${auth}`,
          "Content-Type": "application/x-www-form-urlencoded"
        },
        body: params
      });

      if (!response.ok) {
        throw new Error(`Mailgun error: ${await response.text()}`);
      }

      res.status(200).json({ success: true, message: "Email sent" });
    } catch (err) {
       if (err instanceof z.ZodError) {
        return res.status(400).json({
          message: err.errors[0].message,
          field: err.errors[0]?.path?.join('.'),
        });
      }
      res.status(500).json({ message: err instanceof Error ? err.message : String(err) });
    }
  });

  return httpServer;
}
