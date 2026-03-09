import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Trophy, ShoppingCart, Clock, Users, Copy, QrCode, Download, Upload } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft, debit: ArrowUpRight, prize: Trophy, purchase: ShoppingCart, commission: Users,
};
const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-400", debit: "text-red-400", prize: "text-amber-400", purchase: "text-blue-400", commission: "text-orange-400",
};
const TX_BG: Record<string, string> = {
  credit: "bg-emerald-500/10", debit: "bg-red-500/10", prize: "bg-amber-500/10", purchase: "bg-blue-500/10", commission: "bg-orange-500/10",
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

          <div className="grid grid-cols-2 gap-3 mt-4">
            <Button
              onClick={() => setShowDeposit(true)}
              className="h-12 rounded-xl font-bold text-sm gap-2"
              style={{ background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', boxShadow: '0 6px 20px -4px rgba(16, 185, 129, 0.4)' }}
              data-testid="button-deposit"
            >
              <Download className="w-4 h-4" />
              Deposit
            </Button>
            <Button
              className="h-12 rounded-xl font-bold text-sm gap-2 bg-white/10 hover:bg-white/15 text-white border-0"
              data-testid="button-withdraw"
            >
              <Upload className="w-4 h-4" />
              Withdraw
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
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
                    <div
                      key={tx.id}
                      className="flex items-center gap-3 p-3 rounded-xl hover:bg-white/[0.03] transition-colors cursor-pointer"
                      onClick={() => setSelectedTx(tx)}
                      data-testid={`tx-${tx.id}`}
                    >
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

      <Dialog open={showDeposit} onOpenChange={setShowDeposit}>
        <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-md p-0 gap-0 border-white/[0.06] bg-card">
          <DialogHeader className="p-5 pb-0">
            <DialogTitle className="font-extrabold text-lg">Deposit USDT</DialogTitle>
          </DialogHeader>
          <div className="p-5 space-y-5">
            <div className="text-center">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-amber-500/20 mb-4" style={{ background: 'rgba(245, 158, 11, 0.08)' }}>
                <span className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-amber-500 text-[10px] font-bold uppercase tracking-wider">BEP20 Network (BSC)</span>
              </div>
            </div>

            {user?.depositAddress ? (
              <>
                <div className="flex justify-center">
                  <div className="p-4 bg-white rounded-2xl shadow-lg">
                    <QRCodeSVG
                      value={user.depositAddress}
                      size={180}
                      level="H"
                      includeMargin={false}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center">Wallet Address</p>
                  <div className="flex items-center gap-2 p-3.5 rounded-xl border border-white/[0.06] bg-white/[0.03]">
                    <p className="font-mono text-[11px] break-all text-foreground/80 flex-1 leading-relaxed" data-testid="text-deposit-address">{user.depositAddress}</p>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="shrink-0 w-9 h-9 rounded-lg hover:bg-white/[0.06]"
                      onClick={copyAddress}
                      data-testid="button-copy-address"
                    >
                      <Copy className="w-4 h-4" />
                    </Button>
                  </div>
                </div>

                <div className="rounded-xl p-3.5 border border-amber-500/15" style={{ background: 'rgba(245, 158, 11, 0.05)' }}>
                  <p className="text-[11px] text-amber-400/80 font-semibold leading-relaxed">
                    Only send USDT on the BEP20 (BSC) network. Sending other tokens or using wrong networks will result in permanent loss of funds.
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <QrCode className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-bold text-sm">No deposit address assigned</p>
                <p className="text-xs mt-1 text-muted-foreground/70">Contact support for assistance</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
        <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-md p-0 gap-0 border-white/[0.06] bg-card">
          {selectedTx && (() => {
            const Icon = TX_ICONS[selectedTx.type] || Wallet;
            const isIncoming = selectedTx.type === "credit" || selectedTx.type === "prize" || selectedTx.type === "commission";
            return (
              <>
                <div className="p-5 pb-0">
                  <div className="flex items-center gap-3 mb-5">
                    <div className={`w-11 h-11 rounded-xl ${TX_BG[selectedTx.type]} flex items-center justify-center shrink-0`}>
                      <Icon className={`w-5 h-5 ${TX_COLORS[selectedTx.type]}`} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-extrabold text-base">{TX_LABELS[selectedTx.type] || selectedTx.type}</p>
                      <Badge variant="outline" className={`text-[9px] font-bold mt-0.5 ${TX_BG[selectedTx.type]} border-transparent ${TX_COLORS[selectedTx.type]}`}>Completed</Badge>
                    </div>
                  </div>
                </div>

                <div className="px-5 pb-5">
                  <div className="text-center py-4 mb-4 rounded-xl border border-white/[0.04] bg-white/[0.02]">
                    <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Amount</p>
                    <p className={`text-3xl font-extrabold ${TX_COLORS[selectedTx.type]}`}>
                      {isIncoming ? "+" : "-"}{parseFloat(selectedTx.amount).toFixed(4)}
                    </p>
                    <p className="text-xs text-muted-foreground font-bold mt-0.5">USDT</p>
                  </div>

                  <div className="space-y-3">
                    <div className="flex justify-between items-start py-2.5 border-b border-white/[0.04]">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Description</span>
                      <span className="text-sm font-semibold text-right max-w-[60%]">{selectedTx.description}</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 border-b border-white/[0.04]">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Type</span>
                      <span className="text-sm font-semibold capitalize">{selectedTx.type}</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 border-b border-white/[0.04]">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Status</span>
                      <Badge variant="outline" className={`text-[10px] font-bold ${TX_BG[selectedTx.type]} border-transparent ${TX_COLORS[selectedTx.type]}`}>Completed</Badge>
                    </div>
                    <div className="flex justify-between items-center py-2.5 border-b border-white/[0.04]">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Date</span>
                      <span className="text-sm font-semibold">{new Date(selectedTx.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5 border-b border-white/[0.04]">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Time</span>
                      <span className="text-sm font-semibold">{new Date(selectedTx.createdAt).toLocaleTimeString()}</span>
                    </div>
                    <div className="flex justify-between items-center py-2.5">
                      <span className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">Transaction ID</span>
                      <span className="text-sm font-mono font-semibold text-muted-foreground">#{selectedTx.id}</span>
                    </div>
                  </div>
                </div>
              </>
            );
          })()}
        </DialogContent>
      </Dialog>
    </div>
  );
}
