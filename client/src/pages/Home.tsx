import { useLoans } from "@/hooks/use-loans";
import { CreateLoanDialog } from "@/components/CreateLoanDialog";
import { LoanCard } from "@/components/LoanCard";
import { FileUp, FilePlus, Download, Wallet, TrendingUp, AlertCircle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { motion } from "framer-motion";

export default function Home() {
  const { isFileOpen, isLoading, loans, stats, actions } = useLoans();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="w-12 h-12 text-primary animate-spin" />
          <p className="text-muted-foreground">Loading Ledger...</p>
        </div>
      </div>
    );
  }

  if (!isFileOpen) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-primary/20 rounded-full blur-[128px] pointer-events-none" />
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-[128px] pointer-events-none" />

        <div className="max-w-md w-full text-center space-y-8 relative z-10">
          <div className="space-y-2">
            <h1 className="text-4xl font-bold tracking-tight bg-gradient-to-br from-white to-white/60 bg-clip-text text-transparent">
              Lender's Ledger
            </h1>
            <p className="text-muted-foreground">
              Secure, private, local loan tracking.
            </p>
          </div>

          <Card className="bg-card/50 border-white/10 backdrop-blur-xl">
            <CardContent className="pt-6 space-y-4">
              <Button 
                size="lg" 
                className="w-full h-12 text-base font-semibold bg-primary hover:bg-primary/90 text-primary-foreground shadow-lg shadow-primary/20 transition-all hover:scale-[1.02]"
                onClick={actions.createLedger}
              >
                <FilePlus className="w-5 h-5 mr-2" />
                Create New Ledger
              </Button>
              
              <div className="relative">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-white/10" />
                </div>
                <div className="relative flex justify-center text-xs uppercase">
                  <span className="bg-background px-2 text-muted-foreground">Or</span>
                </div>
              </div>

              <Button 
                variant="outline" 
                size="lg" 
                className="w-full h-12 border-white/10 hover:bg-white/5"
                onClick={actions.openLedger}
              >
                <FileUp className="w-5 h-5 mr-2" />
                Open Existing File
              </Button>
            </CardContent>
          </Card>
          
          <p className="text-xs text-muted-foreground/60">
            Data is stored locally on your device. We do not sync your financial data to the cloud.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <h1 className="font-bold text-lg tracking-tight flex items-center gap-2">
            <Wallet className="w-5 h-5 text-primary" />
            Lender's Ledger
          </h1>
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="icon" onClick={actions.downloadBackup} title="Backup">
              <Download className="w-5 h-5 text-muted-foreground" />
            </Button>
          </div>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-blue-500/10 text-blue-400">
                    <Wallet className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Total Capital Lent</p>
                    <h3 className="text-2xl font-bold font-mono text-white">
                      ${stats.totalLent.toLocaleString()}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-green-500/10 text-green-400">
                    <TrendingUp className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Interest Earned</p>
                    <h3 className="text-2xl font-bold font-mono text-white">
                      ${stats.totalInterest.toLocaleString()}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="bg-card/50 border-white/5 backdrop-blur-sm">
              <CardContent className="p-6">
                <div className="flex items-center gap-4">
                  <div className="p-3 rounded-xl bg-red-500/10 text-red-400">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Outstanding</p>
                    <h3 className="text-2xl font-bold font-mono text-white">
                      ${stats.totalOutstanding.toLocaleString()}
                    </h3>
                  </div>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Action Bar */}
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-semibold">Active Loans</h2>
          <CreateLoanDialog />
        </div>

        {/* Loan List */}
        {loans.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-white/10 rounded-2xl">
            <p className="text-muted-foreground mb-4">No loans recorded yet.</p>
            <CreateLoanDialog />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {loans.map((loan, idx) => (
              <motion.div
                key={loan.id}
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: idx * 0.05 }}
              >
                <LoanCard loan={loan} />
              </motion.div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
