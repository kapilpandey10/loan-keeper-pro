import { useRoute, Link, useLocation } from "wouter";
import { useLoans } from "@/hooks/use-loans";
import { format } from "date-fns";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { ArrowLeft, Trash2, Mail, Calendar, DollarSign, TrendingUp, AlertCircle } from "lucide-react";
import { AddPaymentDialog } from "@/components/AddPaymentDialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";

export default function LoanDetails() {
  const [, params] = useRoute("/loan/:id");
  const [location, setLocation] = useLocation();
  const { loans, actions } = useLoans();
  
  const loan = loans.find(l => l.id === params?.id);

  if (!loan) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4">
        <h1 className="text-2xl font-bold">Loan Not Found</h1>
        <Link href="/">
          <Button>Return Home</Button>
        </Link>
      </div>
    );
  }

  const totalPaid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
  const interestAmt = loan.principalAmount * (loan.interestRate / 100);
  const totalDue = loan.principalAmount + interestAmt;
  const progress = Math.min(100, (totalPaid / totalDue) * 100);

  const handleDelete = async () => {
    await actions.deleteLoan(loan.id);
    setLocation("/");
  };

  return (
    <div className="min-h-screen bg-background pb-20">
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-white/5 bg-background/80 backdrop-blur-md">
        <div className="container mx-auto px-4 h-16 flex items-center gap-4">
          <Link href="/">
            <Button variant="ghost" size="icon" className="hover:bg-white/5">
              <ArrowLeft className="w-5 h-5" />
            </Button>
          </Link>
          <div className="flex-1">
            <h1 className="font-bold text-lg tracking-tight">{loan.borrowerName}</h1>
            <p className="text-xs text-muted-foreground">{loan.borrowerEmail}</p>
          </div>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button variant="ghost" size="icon" className="text-destructive hover:bg-destructive/10 hover:text-destructive">
                <Trash2 className="w-5 h-5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent className="bg-card border-white/10">
              <AlertDialogHeader>
                <AlertDialogTitle>Delete Loan Record?</AlertDialogTitle>
                <AlertDialogDescription>
                  This action cannot be undone. This will permanently delete this loan and all associated payments from your local file.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel>Cancel</AlertDialogCancel>
                <AlertDialogAction onClick={handleDelete} className="bg-destructive hover:bg-destructive/90 text-white">
                  Delete
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </header>

      <main className="container mx-auto px-4 py-8 space-y-8 max-w-4xl">
        {/* Overview Card */}
        <Card className="bg-card border-white/10">
          <CardContent className="p-6 md:p-8 space-y-8">
            <div className="flex flex-col md:flex-row justify-between gap-6">
              <div className="space-y-1">
                <p className="text-sm text-muted-foreground">Total Due Amount</p>
                <h2 className="text-4xl font-bold font-mono tracking-tight text-white">
                  ${totalDue.toLocaleString()}
                </h2>
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-1">
                  <Badge variant="outline" className="text-primary border-primary/20 bg-primary/5">
                    {loan.interestRate}% Interest
                  </Badge>
                  <span>•</span>
                  <span>Issued {format(new Date(loan.dateGiven), 'PPP')}</span>
                </div>
              </div>

              <div className="flex flex-col gap-2 min-w-[200px]">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Principal</span>
                  <span className="font-mono">${loan.principalAmount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Interest</span>
                  <span className="font-mono text-green-400">+${interestAmt.toLocaleString()}</span>
                </div>
                <div className="h-px bg-white/10 my-1" />
                <div className="flex justify-between text-sm font-medium">
                  <span className="text-muted-foreground">Paid so far</span>
                  <span className="font-mono text-blue-400">-${totalPaid.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm font-bold pt-2">
                  <span className="text-white">Remaining</span>
                  <span className="font-mono text-white">${(totalDue - totalPaid).toLocaleString()}</span>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Repayment Progress</span>
                <span className="font-medium text-white">{progress.toFixed(1)}%</span>
              </div>
              <Progress value={progress} className="h-3 bg-white/5" />
            </div>

            <div className="flex gap-3">
              {loan.status !== 'settled' && (
                <AddPaymentDialog 
                  loan={loan}
                  trigger={
                    <Button className="flex-1 bg-primary hover:bg-primary/90 text-primary-foreground font-semibold h-12 shadow-lg shadow-primary/20">
                      <DollarSign className="w-5 h-5 mr-2" />
                      Record Payment
                    </Button>
                  }
                />
              )}
            </div>
          </CardContent>
        </Card>

        {/* Info & Notes */}
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertCircle className="w-4 h-4" />
                Loan Notes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-white/80 leading-relaxed">
                {loan.notes || "No notes added."}
              </p>
            </CardContent>
          </Card>
          
          <Card className="bg-card border-white/5">
            <CardHeader>
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Mail className="w-4 h-4" />
                Communication
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-sm space-y-2">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Borrower</span>
                  <span>{loan.borrowerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Email</span>
                  <span className="text-blue-400">{loan.borrowerEmail}</span>
                </div>
                <div className="pt-2 text-xs text-muted-foreground">
                  * Automatic emails are sent via Mailgun for every transaction.
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Payment History */}
        <div className="space-y-4">
          <h3 className="text-lg font-semibold">Payment History</h3>
          <Card className="bg-card border-white/5 overflow-hidden">
            <Table>
              <TableHeader className="bg-white/5">
                <TableRow className="hover:bg-transparent border-white/5">
                  <TableHead className="w-[120px]">Date</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Note</TableHead>
                  <TableHead className="text-right">Receipt</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {loan.payments.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={4} className="text-center py-8 text-muted-foreground">
                      No payments recorded yet.
                    </TableCell>
                  </TableRow>
                ) : (
                  loan.payments
                    .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                    .map((payment) => (
                    <TableRow key={payment.id} className="hover:bg-white/5 border-white/5">
                      <TableCell className="font-mono text-xs">
                        {format(new Date(payment.date), 'MMM d, yyyy')}
                      </TableCell>
                      <TableCell className="font-mono font-medium text-green-400">
                        +${payment.amount.toLocaleString()}
                      </TableCell>
                      <TableCell className="text-muted-foreground text-sm max-w-[200px] truncate">
                        {payment.note || "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        <Badge variant="secondary" className="text-[10px] bg-white/5 text-muted-foreground hover:bg-white/10">
                          Sent
                        </Badge>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </Card>
        </div>
      </main>
    </div>
  );
}
