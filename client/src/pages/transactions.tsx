import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Pagination, paginateItems } from "@/components/pagination";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Trophy, ShoppingCart, Clock, Users, ChevronRight, ArrowLeftRight, TrendingUp, TrendingDown } from "lucide-react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft, debit: ArrowUpRight, prize: Trophy, purchase: ShoppingCart, commission: Users,
};
const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-600", debit: "text-red-600", prize: "text-amber-600", purchase: "text-rose-600", commission: "text-orange-600",
};
const TX_BG: Record<string, string> = {
  credit: "bg-emerald-50", debit: "bg-red-50", prize: "bg-amber-50", purchase: "bg-rose-50", commission: "bg-orange-50",
};
const TX_LABELS: Record<string, string> = {
  credit: "Deposit", debit: "Withdrawal", prize: "Prize Won", purchase: "Ticket Purchase", commission: "Commission",
};

export default function TransactionsPage() {
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);
  const [txPage, setTxPage] = useState(1);
  const [txFilter, setTxFilter] = useState<string>("all");
  const TX_PER_PAGE = 12;

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const filteredTx = txFilter === "all" ? transactions : transactions.filter(t => t.type === txFilter);

  const totalIn = transactions
    .filter((t) => t.type === "credit" || t.type === "prize" || t.type === "commission")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalOut = transactions
    .filter((t) => t.type === "debit" || t.type === "purchase")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const filterCounts: Record<string, number> = {
    all: transactions.length,
    credit: transactions.filter(t => t.type === "credit").length,
    debit: transactions.filter(t => t.type === "debit").length,
    purchase: transactions.filter(t => t.type === "purchase").length,
    prize: transactions.filter(t => t.type === "prize").length,
    commission: transactions.filter(t => t.type === "commission").length,
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="hero-gradient px-5 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-3" style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <ArrowLeftRight className="w-3.5 h-3.5 text-white/80" />
              <span className="text-[11px] font-semibold text-white/80 uppercase tracking-widest">All Transactions</span>
            </div>
            <p className="text-white/50 text-xs font-medium mt-1">Complete history of all your wallet activity</p>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div className="rounded-2xl p-3.5 text-center" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1.5">
                <TrendingUp className="w-3 h-3 text-emerald-300" />
                <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest">Income</span>
              </div>
              <p className="text-white font-black text-lg tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {totalIn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl p-3.5 text-center" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1.5">
                <TrendingDown className="w-3 h-3 text-red-300" />
                <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest">Spent</span>
              </div>
              <p className="text-white font-black text-lg tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {totalOut.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl p-3.5 text-center" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div className="flex items-center justify-center gap-1.5 mb-1.5">
                <ArrowLeftRight className="w-3 h-3 text-white/50" />
                <span className="text-[9px] text-white/50 font-bold uppercase tracking-widest">Total</span>
              </div>
              <p className="text-white font-black text-lg tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {transactions.length}
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-4">
        <div className="flex items-center gap-2 overflow-x-auto scrollbar-hide pb-1">
          {[
            { key: "all", label: "All", icon: ArrowLeftRight },
            { key: "credit", label: "Deposits", icon: ArrowDownLeft },
            { key: "debit", label: "Withdrawals", icon: ArrowUpRight },
            { key: "purchase", label: "Purchases", icon: ShoppingCart },
            { key: "prize", label: "Prizes", icon: Trophy },
            { key: "commission", label: "Commissions", icon: Users },
          ].map(f => (
            <button
              key={f.key}
              onClick={() => { setTxFilter(f.key); setTxPage(1); }}
              className={`shrink-0 px-3.5 py-2 rounded-xl text-[11px] font-bold transition-all flex items-center gap-1.5 ${
                txFilter === f.key
                  ? 'bg-primary text-white shadow-sm'
                  : 'bg-white border border-border/60 text-muted-foreground hover:bg-muted/50'
              }`}
              data-testid={`filter-${f.key}`}
            >
              <f.icon className="w-3 h-3" />
              {f.label}
              <span className={`ml-0.5 text-[9px] font-black ${txFilter === f.key ? 'text-white/70' : 'text-muted-foreground/50'}`}>
                {filterCounts[f.key]}
              </span>
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between">
          <p className="text-[11px] text-muted-foreground font-semibold">
            {filteredTx.length} transaction{filteredTx.length !== 1 ? "s" : ""}
          </p>
        </div>

        {(() => {
          const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(filteredTx, TX_PER_PAGE);
          const paginatedTx = getPageItems(txPage);

          if (isLoading) return (
            <div className="space-y-2">
              {Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-[68px] w-full rounded-2xl" />)}
            </div>
          );
          if (filteredTx.length === 0) return (
            <div className="text-center py-20">
              <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-7 h-7 text-muted-foreground/30" />
              </div>
              <p className="font-bold text-sm text-muted-foreground">No transactions found</p>
              <p className="text-xs mt-1 text-muted-foreground/60">
                {txFilter === "all" ? "Your transaction history will appear here" : `No ${TX_LABELS[txFilter]?.toLowerCase() || txFilter} transactions yet`}
              </p>
            </div>
          );
          return (
            <>
              <div className="space-y-2">
                {paginatedTx.map((tx) => {
                  const Icon = TX_ICONS[tx.type] || Wallet;
                  const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";
                  return (
                    <button
                      key={tx.id}
                      className="w-full flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-border/60 shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.99] text-left"
                      onClick={() => setSelectedTx(tx)}
                      data-testid={`tx-${tx.id}`}
                    >
                      <div className={`w-11 h-11 rounded-xl ${TX_BG[tx.type]} flex items-center justify-center shrink-0`}>
                        <Icon className={`w-5 h-5 ${TX_COLORS[tx.type]}`} />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-[13px] text-foreground truncate">{tx.description}</p>
                        <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                          {new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(tx.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                        </p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className={`font-black text-sm ${TX_COLORS[tx.type]}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
                            {isIncoming ? "+" : "-"}{parseFloat(tx.amount).toFixed(2)}
                          </p>
                          <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider text-right">
                            {TX_LABELS[tx.type] || tx.type}
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/30" />
                      </div>
                    </button>
                  );
                })}
              </div>
              <Pagination currentPage={txPage} totalPages={totalPages} onPageChange={setTxPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
            </>
          );
        })()}
      </div>

      <Dialog open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
        <DialogContent className="sm:max-w-[400px] p-0 gap-0 rounded-3xl overflow-hidden bg-white border-border/60 shadow-2xl">
          {selectedTx && (() => {
            const Icon = TX_ICONS[selectedTx.type] || Wallet;
            const isIncoming = selectedTx.type === "credit" || selectedTx.type === "prize" || selectedTx.type === "commission";
            return (
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${TX_BG[selectedTx.type]} flex items-center justify-center mx-auto mb-3`}>
                    <Icon className={`w-7 h-7 ${TX_COLORS[selectedTx.type]}`} />
                  </div>
                  <h3 className="font-black text-lg text-foreground">{TX_LABELS[selectedTx.type] || selectedTx.type}</h3>
                  <Badge variant="outline" className={`text-[9px] font-bold mt-2 ${TX_BG[selectedTx.type]} border-transparent ${TX_COLORS[selectedTx.type]}`}>Completed</Badge>
                </div>

                <div className="text-center py-5 mb-5 rounded-2xl bg-muted/50 border border-border">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1.5">Amount</p>
                  <p className={`text-4xl font-black tracking-tight ${TX_COLORS[selectedTx.type]}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
                    {isIncoming ? "+" : "-"}{parseFloat(selectedTx.amount).toFixed(4)}
                  </p>
                  <p className="text-xs text-muted-foreground font-bold mt-1 uppercase tracking-wider">USDT</p>
                </div>

                <div className="rounded-2xl overflow-hidden bg-muted/30 border border-border">
                  {[
                    { label: "Description", value: selectedTx.description || "-" },
                    { label: "Type", value: TX_LABELS[selectedTx.type] || selectedTx.type },
                    { label: "Date", value: new Date(selectedTx.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) },
                    { label: "Time", value: new Date(selectedTx.createdAt).toLocaleTimeString() },
                    { label: "Txn ID", value: `#${selectedTx.id.slice(0, 8)}`, mono: true },
                  ].map((row, i, arr) => (
                    <div key={row.label} className={`flex justify-between items-start px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-border' : ''}`}>
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider shrink-0">{row.label}</span>
                      <span className={`text-[13px] font-semibold text-foreground text-right ml-4 ${(row as any).mono ? 'font-mono text-muted-foreground' : ''}`}>{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
