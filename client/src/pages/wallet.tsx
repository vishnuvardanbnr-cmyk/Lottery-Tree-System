import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Trophy, ShoppingCart, Clock, Users } from "lucide-react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft, debit: ArrowUpRight, prize: Trophy, purchase: ShoppingCart, commission: Users,
};
const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-400", debit: "text-red-400", prize: "text-amber-400", purchase: "text-blue-400", commission: "text-orange-400",
};
const TX_BG: Record<string, string> = {
  credit: "bg-emerald-500/10", debit: "bg-red-500/10", prize: "bg-amber-500/10", purchase: "bg-blue-500/10", commission: "bg-orange-500/10",
};

export default function WalletPage() {
  const { user } = useAuth();
  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const totalIn = transactions.filter((t) => t.type === "credit" || t.type === "prize" || t.type === "commission").reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalOut = transactions.filter((t) => t.type === "debit" || t.type === "purchase").reduce((sum, t) => sum + parseFloat(t.amount), 0);

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="hero-gradient px-5 pt-6 pb-7 md:px-8 md:pt-8 md:pb-10 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-20 right-0 w-48 h-48 rounded-full bg-orange-500/15 blur-[80px]" />
          <div className="absolute bottom-0 -left-10 w-56 h-56 rounded-full bg-red-400/10 blur-[60px]" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2 mb-1">
            <Wallet className="w-4 h-4 text-white/40" />
            <p className="text-white/40 text-[11px] font-semibold uppercase tracking-widest">Current Balance</p>
          </div>
          <p className="text-4xl md:text-5xl font-extrabold text-white mt-2 tracking-tight">
            {parseFloat(user?.walletBalance || "0").toFixed(4)}
          </p>
          <p className="text-white/35 text-sm font-bold mt-1 uppercase tracking-wider">USDT</p>

          <div className="grid grid-cols-2 gap-3 mt-6">
            <div className="rounded-2xl p-4 border border-white/[0.08]" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                <p className="text-white/40 text-[11px] font-semibold uppercase tracking-wider">Received</p>
              </div>
              <p className="text-white font-extrabold text-xl">{totalIn.toFixed(2)}</p>
            </div>
            <div className="rounded-2xl p-4 border border-white/[0.08]" style={{ background: 'rgba(255,255,255,0.06)' }}>
              <div className="flex items-center gap-1.5 mb-2">
                <ArrowUpRight className="w-4 h-4 text-red-400" />
                <p className="text-white/40 text-[11px] font-semibold uppercase tracking-wider">Spent</p>
              </div>
              <p className="text-white font-extrabold text-xl">{totalOut.toFixed(2)}</p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        {user?.depositAddress && (
          <Card className="border-amber-500/15 bg-amber-500/[0.03]">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-2">
                <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">USDT BEP20 Deposit Address</p>
                <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-amber-500/10 text-amber-500 font-bold uppercase tracking-wider">BSC</span>
              </div>
              <p className="font-mono text-xs break-all text-foreground/70 leading-relaxed" data-testid="text-deposit-address">{user.depositAddress}</p>
            </CardContent>
          </Card>
        )}

        <Card className="border-transparent bg-card/80">
          <CardHeader className="px-5 py-4">
            <CardTitle className="text-sm font-bold">Transaction History</CardTitle>
          </CardHeader>
          <CardContent className="px-5 pb-5">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}
              </div>
            ) : transactions.length === 0 ? (
              <div className="text-center py-14 text-muted-foreground">
                <Clock className="w-10 h-10 mx-auto mb-3 opacity-10" />
                <p className="font-bold text-sm">No transactions yet</p>
                <p className="text-xs mt-1 text-muted-foreground/70">Your history will appear here</p>
              </div>
            ) : (
              <div className="space-y-1.5">
                {transactions.map((tx) => {
                  const Icon = TX_ICONS[tx.type] || Wallet;
                  const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";
                  return (
                    <div key={tx.id} className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.02] transition-colors" data-testid={`tx-${tx.id}`}>
                      <div className={`w-9 h-9 rounded-xl ${TX_BG[tx.type]} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-4 h-4 ${TX_COLORS[tx.type]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{tx.description}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">{new Date(tx.createdAt).toLocaleString()}</p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className={`font-extrabold text-sm ${TX_COLORS[tx.type]}`}>{isIncoming ? "+" : "-"}{parseFloat(tx.amount).toFixed(2)}</p>
                        <p className="text-[9px] text-muted-foreground capitalize font-semibold">{tx.type}</p>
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
