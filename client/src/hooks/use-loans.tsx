import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { type Loan, type Payment, type LoansData } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';
import { nanoid } from 'nanoid';

// ==========================================
// Types & Constants
// ==========================================

interface LoansContextType {
  loans: Loan[];
  isFileOpen: boolean;
  isLoading: boolean;
  fileName: string | null;
  stats: {
    totalLent: number;
    totalInterest: number;
    totalOutstanding: number;
    activeLoansCount: number;
  };
  actions: {
    createLedger: () => Promise<void>;
    openLedger: () => Promise<void>;
    addLoan: (loan: Omit<Loan, 'id' | 'payments' | 'status'>) => Promise<void>;
    addPayment: (loanId: string, payment: Omit<Payment, 'id'>) => Promise<void>;
    deleteLoan: (loanId: string) => Promise<void>;
    downloadBackup: () => void;
  };
}

const LoansContext = createContext<LoansContextType | undefined>(undefined);

const INITIAL_DATA: LoansData = {
  version: 1,
  loans: []
};

// ==========================================
// Helper Functions
// ==========================================

function calculateLoanStatus(loan: Loan): Loan['status'] {
  const totalPaid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
  // Calculate total due with simple interest for status checking
  // Principal + (Principal * Rate * (Days / 365)) - simplified to just Rate as flat fee for MVP if not specified
  // Assuming Interest Rate is a flat percentage of principal for this MVP to keep it simple
  const totalInterest = loan.principalAmount * (loan.interestRate / 100);
  const totalDue = loan.principalAmount + totalInterest;

  if (totalPaid >= totalDue - 0.01) return 'settled'; // Tolerance for float math
  if (totalPaid > 0) return 'partially_paid';
  return 'active';
}

// ==========================================
// Provider Component
// ==========================================

export function LoansProvider({ children }: { children: ReactNode }) {
  const [fileHandle, setFileHandle] = useState<FileSystemFileHandle | null>(null);
  const [data, setData] = useState<LoansData>(INITIAL_DATA);
  const [isFileOpen, setIsFileOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Load data when file handle changes
  useEffect(() => {
    async function loadFile() {
      if (!fileHandle) return;
      
      try {
        setIsLoading(true);
        const file = await fileHandle.getFile();
        const text = await file.text();
        const json = JSON.parse(text);
        // Basic validation could go here
        setData(json);
        setIsFileOpen(true);
      } catch (error) {
        console.error("Failed to read file:", error);
        toast({
          title: "Error reading file",
          description: "Could not parse the ledger file.",
          variant: "destructive"
        });
      } finally {
        setIsLoading(false);
      }
    }

    loadFile();
  }, [fileHandle, toast]);

  // Save data helper
  const saveData = async (newData: LoansData) => {
    if (!fileHandle) return;
    
    try {
      const writable = await fileHandle.createWritable();
      await writable.write(JSON.stringify(newData, null, 2));
      await writable.close();
      setData(newData);
    } catch (error) {
      console.error("Failed to save:", error);
      toast({
        title: "Save failed",
        description: "Could not write to the ledger file.",
        variant: "destructive"
      });
      throw error;
    }
  };

  // Actions
  const createLedger = async () => {
    try {
      console.log("Attempting to create ledger...");
      // Check if the API is supported
      if (!('showSaveFilePicker' in window)) {
        toast({
          title: "Not Supported",
          description: "Your browser does not support the File System Access API. Please use a modern desktop browser like Chrome or Edge.",
          variant: "destructive"
        });
        return;
      }

      // @ts-ignore
      const handle = await window.showSaveFilePicker({
        suggestedName: 'loans_data.json',
        types: [{
          description: 'JSON Files',
          accept: { 'application/json': ['.json'] },
        }],
      });
      console.log("File handle obtained:", handle);
      setFileHandle(handle);
      await saveData(INITIAL_DATA); // Initialize empty file
      setIsFileOpen(true);
      toast({ title: "Ledger created", description: "You can now start tracking loans." });
    } catch (err) {
      console.error("Create ledger error:", err);
      // User cancelled or error
      if ((err as Error).name !== 'AbortError') {
        toast({
          title: "Action Failed",
          description: (err as Error).message,
          variant: "destructive"
        });
      }
    }
  };

  const openLedger = async () => {
    try {
      console.log("Attempting to open ledger...");
      if (!('showOpenFilePicker' in window)) {
        toast({
          title: "Not Supported",
          description: "Your browser does not support the File System Access API.",
          variant: "destructive"
        });
        return;
      }

      // @ts-ignore
      const [handle] = await window.showOpenFilePicker({
        types: [{
          description: 'JSON Files',
          accept: { 'application/json': ['.json'] },
        }],
        multiple: false,
      });
      console.log("File handle obtained:", handle);
      setFileHandle(handle);
      setIsFileOpen(true);
    } catch (err) {
      console.error("Open ledger error:", err);
      if ((err as Error).name !== 'AbortError') {
        toast({
          title: "Action Failed",
          description: (err as Error).message,
          variant: "destructive"
        });
      }
    }
  };

  const addLoan = async (loanInput: Omit<Loan, 'id' | 'payments' | 'status'>) => {
    const newLoan: Loan = {
      ...loanInput,
      id: nanoid(),
      payments: [],
      status: 'active'
    };

    const newData = {
      ...data,
      loans: [newLoan, ...data.loans]
    };

    await saveData(newData);
    
    // Send email notification (non-blocking)
    apiRequest('POST', '/api/email/loan-statement', { loan: newLoan })
      .then(() => toast({ title: "Email Sent", description: "Loan statement sent to borrower." }))
      .catch((e) => {
        console.error("Email failed", e);
        toast({ title: "Email Failed", description: "Could not send loan statement.", variant: "destructive" });
      });
  };

  const addPayment = async (loanId: string, paymentInput: Omit<Payment, 'id'>) => {
    const newPayment: Payment = {
      ...paymentInput,
      id: nanoid()
    };

    const newData = {
      ...data,
      loans: data.loans.map(loan => {
        if (loan.id !== loanId) return loan;
        
        const updatedLoan = {
          ...loan,
          payments: [newPayment, ...loan.payments]
        };
        // Recalculate status
        updatedLoan.status = calculateLoanStatus(updatedLoan);
        return updatedLoan;
      })
    };

    await saveData(newData);

    const updatedLoan = newData.loans.find(l => l.id === loanId);
    if (updatedLoan) {
      // Send email notification
      apiRequest('POST', '/api/email/payment-receipt', { loan: updatedLoan, paymentId: newPayment.id })
        .then(() => toast({ title: "Receipt Sent", description: "Payment receipt sent to borrower." }))
        .catch((e) => {
          console.error("Email failed", e);
          toast({ title: "Email Failed", description: "Could not send receipt.", variant: "destructive" });
        });
    }
  };

  const deleteLoan = async (loanId: string) => {
    const newData = {
      ...data,
      loans: data.loans.filter(l => l.id !== loanId)
    };
    await saveData(newData);
    toast({ title: "Loan Deleted", description: "The record has been removed." });
  };

  const downloadBackup = () => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ledger_backup_${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  // Stats Calculation
  const stats = data.loans.reduce((acc, loan) => {
    const totalPaid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
    const interestAmt = loan.principalAmount * (loan.interestRate / 100);
    const totalDue = loan.principalAmount + interestAmt;
    
    acc.totalLent += loan.principalAmount;
    acc.totalInterest += interestAmt; // Potential interest
    acc.totalOutstanding += Math.max(0, totalDue - totalPaid);
    
    if (loan.status === 'active' || loan.status === 'partially_paid') {
      acc.activeLoansCount++;
    }
    
    return acc;
  }, {
    totalLent: 0,
    totalInterest: 0,
    totalOutstanding: 0,
    activeLoansCount: 0
  });

  return (
    <LoansContext.Provider value={{
      loans: data.loans,
      isFileOpen,
      isLoading,
      fileName: fileHandle?.name || null,
      stats,
      actions: {
        createLedger,
        openLedger,
        addLoan,
        addPayment,
        deleteLoan,
        downloadBackup
      }
    }}>
      {children}
    </LoansContext.Provider>
  );
}

export function useLoans() {
  const context = useContext(LoansContext);
  if (!context) {
    throw new Error("useLoans must be used within a LoansProvider");
  }
  return context;
}
