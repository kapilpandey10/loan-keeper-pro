import { Link } from "wouter";
import { type Loan } from "@shared/schema";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { ChevronRight, Calendar, DollarSign } from "lucide-react";
import { format } from "date-fns";
import { AddPaymentDialog } from "./AddPaymentDialog";

export function LoanCard({ loan }: { loan: Loan }) {
  const totalPaid = loan.payments.reduce((sum, p) => sum + p.amount, 0);
  const interestAmt = loan.principalAmount * (loan.interestRate / 100);
  const totalDue = loan.principalAmount + interestAmt;
  const progress = Math.min(100, (totalPaid / totalDue) * 100);
  
  const statusColors = {
    active: "bg-blue-500/10 text-blue-400 border-blue-500/20",
    partially_paid: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
    settled: "bg-green-500/10 text-green-400 border-green-500/20",
  };

  const statusLabels = {
    active: "Active",
    partially_paid: "Partial",
    settled: "Settled",
  };

  return (
    <Card className="group hover:border-primary/30 transition-all duration-300 hover:shadow-lg hover:shadow-primary/5 bg-card/40 backdrop-blur-sm border-white/5 overflow-hidden">
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <div className="space-y-1">
          <CardTitle className="text-lg font-medium text-white group-hover:text-primary transition-colors">
            {loan.borrowerName}
          </CardTitle>
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <Calendar className="w-3 h-3" />
            {format(new Date(loan.dateGiven), 'MMM d, yyyy')}
          </div>
        </div>
        <Badge variant="outline" className={`${statusColors[loan.status]} border capitalize`}>
          {statusLabels[loan.status]}
        </Badge>
      </CardHeader>
      
      <CardContent>
        <div className="mt-4 space-y-4">
          <div className="flex justify-between items-end">
            <div>
              <p className="text-sm text-muted-foreground">Outstanding</p>
              <p className="text-2xl font-bold font-mono text-white">
                ${(totalDue - totalPaid).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-muted-foreground mb-1">Total Loan</p>
              <p className="text-sm font-medium font-mono">${totalDue.toLocaleString()}</p>
            </div>
          </div>

          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Progress</span>
              <span>{progress.toFixed(0)}%</span>
            </div>
            <Progress value={progress} className="h-2 bg-white/5" />
          </div>

          <div className="flex gap-2 pt-2">
            <Link href={`/loan/${loan.id}`} className="flex-1">
              <Button variant="outline" className="w-full border-white/10 hover:bg-white/5 hover:text-white">
                Details <ChevronRight className="w-4 h-4 ml-1 opacity-50" />
              </Button>
            </Link>
            
            {loan.status !== 'settled' && (
              <AddPaymentDialog 
                loan={loan} 
                trigger={
                  <Button variant="secondary" className="bg-primary/10 text-primary hover:bg-primary/20 hover:text-primary border border-primary/20">
                    <DollarSign className="w-4 h-4" />
                  </Button>
                } 
              />
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
