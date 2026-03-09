import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import type { WalletTransaction } from "@shared/schema";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Trophy,
  ShoppingCart,
  TrendingUp,
  Clock,
} from "lucide-react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft,
  debit: ArrowUpRight,
  prize: Trophy,
  purchase: ShoppingCart,
};

const TX_COLORS: Record<string, string> = {
  credit: "text-green-500",
  debit: "text-red-500",
  prize: "text-yellow-500",
  purchase: "text-blue-500",
};

const TX_BG: Record<string, string> = {
  credit: "bg-green-500/10",
  debit: "bg-red-500/10",
  prize: "bg-yellow-500/10",
  purchase: "bg-blue-500/10",
};

export default function WalletPage() {
  const { user } = useAuth();

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const totalIn = transactions
    .filter((t) => t.type === "credit" || t.type === "prize")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalOut = transactions
    .filter((t) => t.type === "debit" || t.type === "purchase")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Wallet</h1>
        <p className="text-muted-foreground">Track your balance and transaction history</p>
      </div>

      {/* Balance Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <Card className="md:col-span-1 border-primary/20 bg-gradient-to-br from-primary/5 via-background to-primary/10">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-muted-foreground" />
              <p className="text-sm text-muted-foreground">Current Balance</p>
            </div>
            <p className="text-4xl font-bold mt-2">
              {parseFloat(user?.walletBalance || "0").toFixed(4)}
            </p>
            <p className="text-lg text-muted-foreground">USDT</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <ArrowDownLeft className="w-4 h-4 text-green-500" />
              <p className="text-sm text-muted-foreground">Total Received</p>
            </div>
            <p className="text-2xl font-bold text-green-500">{totalIn.toFixed(4)}</p>
            <p className="text-sm text-muted-foreground">USDT</p>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5">
            <div className="flex items-center gap-2 mb-1">
              <ArrowUpRight className="w-4 h-4 text-red-500" />
              <p className="text-sm text-muted-foreground">Total Spent</p>
            </div>
            <p className="text-2xl font-bold text-red-500">{totalOut.toFixed(4)}</p>
            <p className="text-sm text-muted-foreground">USDT</p>
          </CardContent>
        </Card>
      </div>

      {/* Wallet Address */}
      {user?.walletAddress && (
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Connected Wallet Address</p>
            <p className="font-mono text-sm break-all">{user.walletAddress}</p>
          </CardContent>
        </Card>
      )}

      {/* Transactions */}
      <Card>
        <CardHeader>
          <CardTitle>Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-16 text-muted-foreground">
              <Clock className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No transactions yet</p>
              <p className="text-sm">Your transaction history will appear here</p>
            </div>
          ) : (
            <div className="space-y-3">
              {transactions.map((tx) => {
                const Icon = TX_ICONS[tx.type] || Wallet;
                const isIncoming = tx.type === "credit" || tx.type === "prize";

                return (
                  <div
                    key={tx.id}
                    className="flex items-center gap-4 p-3 rounded-md bg-muted/30"
                    data-testid={`tx-${tx.id}`}
                  >
                    <div
                      className={`w-10 h-10 rounded-full ${TX_BG[tx.type]} flex items-center justify-center shrink-0`}
                    >
                      <Icon className={`w-5 h-5 ${TX_COLORS[tx.type]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{tx.description}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className={`font-bold ${TX_COLORS[tx.type]}`}>
                        {isIncoming ? "+" : "-"}
                        {parseFloat(tx.amount).toFixed(4)} USDT
                      </p>
                      <Badge variant="outline" className="text-xs capitalize">
                        {tx.type}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
