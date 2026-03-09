import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Trophy, ShoppingCart, Clock, Users, Copy, QrCode, Download, Upload, ChevronRight, Shield } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft, debit: ArrowUpRight, prize: Trophy, purchase: ShoppingCart, commission: Users,
};
const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-400", debit: "text-red-400", prize: "text-amber-400", purchase: "text-blue-400", commission: "text-orange-400",
};
const TX_BG: Record<string, string> = {
  credit: "bg-emerald-500/15", debit: "bg-red-500/15", prize: "bg-amber-500/15", purchase: "bg-blue-500/15", commission: "bg-orange-500/15",
};
const TX_LABELS: Record<string, string> = {
  credit: "Deposit", debit: "Withdrawal", prize: "Prize Won", purchase: "Ticket Purchase", commission: "Commission",
};

export default function WalletPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [showDeposit, setShowDeposit] = useState(false);
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const totalIn = transactions.filter((t) => t.type === "credit" || t.type === "prize" || t.type === "commission").reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalOut = transactions.filter((t) => t.type === "debit" || t.type === "purchase").reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const copyAddress = () => {
    if (!user?.depositAddress) return;
    navigator.clipboard.writeText(user.depositAddress);
    toast({ title: "Address copied to clipboard" });
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="relative overflow-hidden">
        <div className="absolute inset-0" style={{ background: 'linear-gradient(160deg, #1a0a0a 0%, #2d0e0e 30%, #1a0808 60%, #0d0505 100%)' }} />
        <div className="absolute inset-0">
          <div className="absolute top-[-30%] left-[-20%] w-[70%] h-[80%] rounded-full opacity-40" style={{ background: 'radial-gradient(circle, rgba(185,28,28,0.3) 0%, transparent 70%)' }} />
          <div className="absolute bottom-[-20%] right-[-10%] w-[50%] h-[60%] rounded-full opacity-30" style={{ background: 'radial-gradient(circle, rgba(146,64,14,0.25) 0%, transparent 70%)' }} />
          <div className="absolute top-[20%] right-[10%] w-24 h-24 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.4) 0%, transparent 70%)' }} />
        </div>

        <div className="relative px-5 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[11px] font-semibold text-white/50 uppercase tracking-widest">Total Balance</span>
            </div>
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-[11px] text-white/30 font-bold self-start mt-3">$</span>
              <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {parseFloat(user?.walletBalance || "0").toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h1>
            </div>
            <p className="text-white/25 text-xs font-bold mt-1.5 uppercase tracking-[0.3em]">USDT</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(16,185,129,0.12) 0%, rgba(16,185,129,0.04) 100%)', border: '1px solid rgba(16,185,129,0.15)' }}>
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-6 h-6 rounded-lg bg-emerald-500/20 flex items-center justify-center">
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-400" />
                </div>
                <span className="text-[10px] text-emerald-400/60 font-bold uppercase tracking-widest">Income</span>
              </div>
              <p className="text-white font-black text-xl tracking-tight">{totalIn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="rounded-2xl p-4 relative overflow-hidden" style={{ background: 'linear-gradient(135deg, rgba(239,68,68,0.12) 0%, rgba(239,68,68,0.04) 100%)', border: '1px solid rgba(239,68,68,0.15)' }}>
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-6 h-6 rounded-lg bg-red-500/20 flex items-center justify-center">
                  <ArrowUpRight className="w-3.5 h-3.5 text-red-400" />
                </div>
                <span className="text-[10px] text-red-400/60 font-bold uppercase tracking-widest">Spent</span>
              </div>
              <p className="text-white font-black text-xl tracking-tight">{totalOut.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => setShowDeposit(true)}
              className="group relative h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 text-white transition-all duration-200 active:scale-[0.97]"
              style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 8px 32px -8px rgba(16,185,129,0.5), inset 0 1px 0 rgba(255,255,255,0.15)' }}
              data-testid="button-deposit"
            >
              <Download className="w-[18px] h-[18px]" />
              Deposit
            </button>
            <button
              className="group relative h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 text-white/80 transition-all duration-200 active:scale-[0.97]"
              style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.08) 0%, rgba(255,255,255,0.03) 100%)', border: '1px solid rgba(255,255,255,0.1)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.05)' }}
              data-testid="button-withdraw"
            >
              <Upload className="w-[18px] h-[18px]" />
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold">Transactions</h2>
          <span className="text-[11px] text-muted-foreground font-semibold">{transactions.length} total</span>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[68px] w-full rounded-2xl" />)}
          </div>
        ) : transactions.length === 0 ? (
          <div className="text-center py-16">
            <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <Clock className="w-7 h-7 text-white/10" />
            </div>
            <p className="font-bold text-sm text-white/40">No transactions yet</p>
            <p className="text-xs mt-1 text-white/20">Deposit funds to get started</p>
          </div>
        ) : (
          <div className="space-y-1.5">
            {transactions.map((tx) => {
              const Icon = TX_ICONS[tx.type] || Wallet;
              const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";
              return (
                <button
                  key={tx.id}
                  className="w-full flex items-center gap-3.5 p-3.5 rounded-2xl transition-all duration-150 active:scale-[0.99] text-left"
                  style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}
                  onClick={() => setSelectedTx(tx)}
                  data-testid={`tx-${tx.id}`}
                >
                  <div className={`w-11 h-11 rounded-xl ${TX_BG[tx.type]} flex items-center justify-center shrink-0`}>
                    <Icon className={`w-5 h-5 ${TX_COLORS[tx.type]}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[13px] text-white/90 truncate">{tx.description}</p>
                    <p className="text-[10px] text-white/25 font-medium mt-0.5">{new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(tx.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                  </div>
                  <div className="text-right shrink-0 flex items-center gap-2">
                    <div>
                      <p className={`font-black text-sm ${TX_COLORS[tx.type]}`}>{isIncoming ? "+" : "-"}{parseFloat(tx.amount).toFixed(2)}</p>
                      <p className="text-[9px] text-white/20 font-semibold uppercase tracking-wider text-right">{tx.type}</p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-white/10" />
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>

      <Dialog open={showDeposit} onOpenChange={setShowDeposit}>
        <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-[400px] p-0 gap-0 rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(180deg, #1a0d0d 0%, #0d0505 100%)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="font-black text-xl text-center">Deposit USDT</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center mt-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-amber-400 text-[10px] font-bold uppercase tracking-widest">BEP20 Network</span>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {user?.depositAddress ? (
              <>
                <div className="flex justify-center">
                  <div className="p-5 rounded-2xl bg-white shadow-2xl shadow-black/30">
                    <QRCodeSVG value={user.depositAddress} size={160} level="H" includeMargin={false} />
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest text-center mb-2.5">Wallet Address</p>
                  <div className="flex items-center gap-2 p-3.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
                    <p className="font-mono text-[11px] break-all text-white/60 flex-1 leading-relaxed" data-testid="text-deposit-address">{user.depositAddress}</p>
                    <button
                      className="shrink-0 w-10 h-10 rounded-xl flex items-center justify-center transition-colors"
                      style={{ background: 'rgba(255,255,255,0.06)' }}
                      onClick={copyAddress}
                      data-testid="button-copy-address"
                    >
                      <Copy className="w-4 h-4 text-white/50" />
                    </button>
                  </div>
                </div>

                <div className="rounded-xl p-3.5 flex items-start gap-2.5" style={{ background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.12)' }}>
                  <Shield className="w-4 h-4 text-amber-500/60 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-400/70 font-medium leading-relaxed">
                    Only send USDT on the BEP20 (BSC) network. Wrong tokens or networks cause permanent loss.
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-2xl mx-auto mb-4 flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <QrCode className="w-7 h-7 text-white/10" />
                </div>
                <p className="font-bold text-sm text-white/40">No deposit address assigned</p>
                <p className="text-xs mt-1 text-white/20">Contact support for assistance</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
        <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-[400px] p-0 gap-0 rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(180deg, #1a0d0d 0%, #0d0505 100%)', border: '1px solid rgba(255,255,255,0.06)' }}>
          {selectedTx && (() => {
            const Icon = TX_ICONS[selectedTx.type] || Wallet;
            const isIncoming = selectedTx.type === "credit" || selectedTx.type === "prize" || selectedTx.type === "commission";
            return (
              <div className="p-6">
                <div className="text-center mb-6">
                  <div className={`w-14 h-14 rounded-2xl ${TX_BG[selectedTx.type]} flex items-center justify-center mx-auto mb-3`}>
                    <Icon className={`w-7 h-7 ${TX_COLORS[selectedTx.type]}`} />
                  </div>
                  <h3 className="font-black text-lg">{TX_LABELS[selectedTx.type] || selectedTx.type}</h3>
                  <Badge variant="outline" className={`text-[9px] font-bold mt-2 ${TX_BG[selectedTx.type]} border-transparent ${TX_COLORS[selectedTx.type]}`}>Completed</Badge>
                </div>

                <div className="text-center py-5 mb-5 rounded-2xl" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <p className="text-[10px] text-white/25 font-bold uppercase tracking-widest mb-1.5">Amount</p>
                  <p className={`text-4xl font-black tracking-tight ${TX_COLORS[selectedTx.type]}`}>
                    {isIncoming ? "+" : "-"}{parseFloat(selectedTx.amount).toFixed(4)}
                  </p>
                  <p className="text-xs text-white/20 font-bold mt-1 uppercase tracking-wider">USDT</p>
                </div>

                <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                  {[
                    { label: "Description", value: selectedTx.description || "-" },
                    { label: "Type", value: selectedTx.type, capitalize: true },
                    { label: "Date", value: new Date(selectedTx.createdAt).toLocaleDateString(undefined, { month: 'long', day: 'numeric', year: 'numeric' }) },
                    { label: "Time", value: new Date(selectedTx.createdAt).toLocaleTimeString() },
                    { label: "Txn ID", value: `#${selectedTx.id.slice(0, 8)}`, mono: true },
                  ].map((row, i, arr) => (
                    <div key={row.label} className={`flex justify-between items-start px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-white/[0.03]' : ''}`}>
                      <span className="text-[11px] text-white/25 font-semibold uppercase tracking-wider shrink-0">{row.label}</span>
                      <span className={`text-[13px] font-semibold text-right ml-4 ${row.mono ? 'font-mono text-white/40' : row.capitalize ? 'capitalize' : ''}`}>{row.value}</span>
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
