import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import type { WalletTransaction } from "@shared/schema";
import {
  Wallet,
  ArrowUpRight,
  ArrowDownLeft,
  Trophy,
  ShoppingCart,
  Clock,
  Users,
} from "lucide-react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft,
  debit: ArrowUpRight,
  prize: Trophy,
  purchase: ShoppingCart,
  commission: Users,
};

const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-500",
  debit: "text-red-500",
  prize: "text-amber-500",
  purchase: "text-blue-500",
  commission: "text-violet-500",
};

const TX_BG: Record<string, string> = {
  credit: "bg-emerald-500/10",
  debit: "bg-red-500/10",
  prize: "bg-amber-500/10",
  purchase: "bg-blue-500/10",
  commission: "bg-violet-500/10",
};

export default function WalletPage() {
  const { user } = useAuth();

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const totalIn = transactions
    .filter((t) => t.type === "credit" || t.type === "prize" || t.type === "commission")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const totalOut = transactions
    .filter((t) => t.type === "debit" || t.type === "purchase")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  return (
    <div className="space-y-5 max-w-4xl mx-auto">
      <div className="bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-950 px-4 pt-5 pb-6 md:px-6 md:pt-6 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden glow-purple">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 right-0 w-40 h-40 rounded-full bg-violet-500 blur-3xl" />
          <div className="absolute bottom-0 -left-10 w-48 h-48 rounded-full bg-amber-400 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-white/60" />
            <p className="text-white/60 text-sm font-medium">Current Balance</p>
          </div>
          <p className="text-4xl md:text-5xl font-bold text-white mt-2 tracking-tight">
            {parseFloat(user?.walletBalance || "0").toFixed(4)}
          </p>
          <p className="text-white/50 text-base mt-1">USDT</p>

          <div className="grid grid-cols-2 gap-3 mt-5">
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
              <div className="flex items-center gap-1.5 mb-1">
                <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-300" />
                <p className="text-white/60 text-xs">Received</p>
              </div>
              <p className="text-white font-bold text-lg">{totalIn.toFixed(2)}</p>
            </div>
            <div className="bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
              <div className="flex items-center gap-1.5 mb-1">
                <ArrowUpRight className="w-3.5 h-3.5 text-red-300" />
                <p className="text-white/60 text-xs">Spent</p>
              </div>
              <p className="text-white font-bold text-lg">{totalOut.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        {user?.depositAddress && (
          <Card className="border-primary/20 bg-primary/5">
            <CardContent className="p-3.5">
              <div className="flex items-center justify-between mb-1">
                <p className="text-[11px] text-muted-foreground font-medium">USDT BEP20 Deposit Address</p>
                <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-600 font-medium">BSC Network</span>
              </div>
              <p className="font-mono text-xs break-all text-foreground/80 mt-1" data-testid="text-deposit-address">{user.depositAddress}</p>
            </CardContent>
          </Card>
        )}

        <Card>
          <CardHeader className="px-4 py-3 md:px-6 md:py-4">
            <CardTitle className="text-sm font-semibold">Transaction History</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-xl" />
                ))}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-sm">No transactions yet</p>
                <p className="text-xs mt-1">Your history will appear here</p>
              </div>
            ) : (
              <div className="space-y-2">
                {transactions.map((tx) => {
                  const Icon = TX_ICONS[tx.type] || Wallet;
                  const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";

                  return (
                    <div
                      key={tx.id}
                      className="flex items-center gap-3 p-3 rounded-xl bg-muted/30"
                      data-testid={`tx-${tx.id}`}
                    >
                      <div
                        className={`w-9 h-9 rounded-full ${TX_BG[tx.type]} flex items-center justify-center shrink-0`}
                      >
                        <Icon className={`w-4 h-4 ${TX_COLORS[tx.type]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">{tx.description}</p>
                        <p className="text-[11px] text-muted-foreground">
                          {new Date(tx.createdAt).toLocaleString()}
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-bold text-sm ${TX_COLORS[tx.type]}`}>
                          {isIncoming ? "+" : "-"}
                          {parseFloat(tx.amount).toFixed(2)}
                        </p>
                        <p className="text-[10px] text-muted-foreground capitalize">{tx.type}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
