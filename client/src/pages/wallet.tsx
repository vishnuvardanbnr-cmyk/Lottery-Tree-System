import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Pagination, paginateItems } from "@/components/pagination";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Trophy, ShoppingCart, Clock, Users, Copy, QrCode, Download, Upload, ChevronRight, Shield, Loader2, Search, CheckCircle2, AlertCircle, RefreshCw } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

const TX_ICONS: Record<string, typeof Wallet> = {
  credit: ArrowDownLeft, debit: ArrowUpRight, prize: Trophy, purchase: ShoppingCart, commission: Users,
};
const TX_COLORS: Record<string, string> = {
  credit: "text-emerald-600", debit: "text-red-600", prize: "text-amber-600", purchase: "text-blue-600", commission: "text-orange-600",
};
const TX_BG: Record<string, string> = {
  credit: "bg-emerald-50", debit: "bg-red-50", prize: "bg-amber-50", purchase: "bg-blue-50", commission: "bg-orange-50",
};
const TX_LABELS: Record<string, string> = {
  credit: "Deposit", debit: "Withdrawal", prize: "Prize Won", purchase: "Ticket Purchase", commission: "Commission",
};

export default function WalletPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);
  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);
  const [txPage, setTxPage] = useState(1);
  const [txFilter, setTxFilter] = useState<string>("all");
  const TX_PER_PAGE = 10;

  const [isChecking, setIsChecking] = useState(false);
  const [depositStatus, setDepositStatus] = useState<{ status: string; balance: string; message: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const filteredTx = txFilter === "all" ? transactions : transactions.filter(t => t.type === txFilter);
  const totalIn = transactions.filter((t) => t.type === "credit" || t.type === "prize" || t.type === "commission").reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalOut = transactions.filter((t) => t.type === "debit" || t.type === "purchase").reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const copyAddress = () => {
    if (!user?.depositAddress) return;
    navigator.clipboard.writeText(user.depositAddress);
    toast({ title: "Address copied to clipboard" });
  };

  const checkDeposit = async () => {
    setIsChecking(true);
    setDepositStatus(null);
    try {
      const res = await apiRequest("POST", "/api/users/wallet/check-deposit", {});
      const data = await res.json();
      setDepositStatus(data);
      if (data.status === "found") {
        await processDeposit();
      }
    } catch (err: any) {
      toast({ title: "Check failed", description: err.message, variant: "destructive" });
    } finally {
      setIsChecking(false);
    }
  };

  const processDeposit = async () => {
    setIsProcessing(true);
    try {
      const res = await apiRequest("POST", "/api/users/wallet/process-deposit", {});
      const data = await res.json();
      if (data.success) {
        toast({ title: "Deposit successful!", description: `${data.amount} USDT credited to your wallet` });
        queryClient.invalidateQueries({ queryKey: ["/api/users/wallet/transactions"] });
        await refreshUser();
        setDepositStatus({ status: "success", balance: data.amount, message: data.message });
      }
    } catch (err: any) {
      toast({ title: "Deposit failed", description: err.message, variant: "destructive" });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleWithdraw = async () => {
    if (!withdrawAmount || !withdrawAddress) return;
    setIsWithdrawing(true);
    try {
      const res = await apiRequest("POST", "/api/users/wallet/withdraw", {
        amount: withdrawAmount,
        walletAddress: withdrawAddress,
      });
      const data = await res.json();
      if (data.success) {
        toast({ title: "Withdrawal successful!", description: `${data.amount} USDT sent` });
        queryClient.invalidateQueries({ queryKey: ["/api/users/wallet/transactions"] });
        await refreshUser();
        setShowWithdraw(false);
        setWithdrawAmount("");
        setWithdrawAddress("");
      }
    } catch (err: any) {
      toast({ title: "Withdrawal failed", description: err.message, variant: "destructive" });
    } finally {
      setIsWithdrawing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="hero-gradient px-5 pt-8 pb-6 md:px-8 md:pt-10 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-center mb-6">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4" style={{ background: 'rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.2)' }}>
              <div className="w-2 h-2 rounded-full bg-white animate-pulse" />
              <span className="text-[11px] font-semibold text-white/80 uppercase tracking-widest">Total Balance</span>
            </div>
            <div className="flex items-baseline justify-center gap-2">
              <span className="text-[11px] text-white/50 font-bold self-start mt-3">$</span>
              <h1 className="text-5xl md:text-6xl font-black text-white tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {parseFloat(user?.walletBalance || "0").toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h1>
            </div>
            <p className="text-white/40 text-xs font-bold mt-1.5 uppercase tracking-[0.3em]">USDT</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.2)' }}>
                  <ArrowDownLeft className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Income</span>
              </div>
              <p className="text-white font-black text-xl tracking-tight">{totalIn.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.15)' }}>
              <div className="flex items-center gap-2 mb-2.5">
                <div className="w-6 h-6 rounded-lg flex items-center justify-center" style={{ background: 'rgba(255,255,255,0.2)' }}>
                  <ArrowUpRight className="w-3.5 h-3.5 text-white" />
                </div>
                <span className="text-[10px] text-white/60 font-bold uppercase tracking-widest">Spent</span>
              </div>
              <p className="text-white font-black text-xl tracking-tight">{totalOut.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setShowDeposit(true); setDepositStatus(null); }}
              className="group h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 text-white transition-all active:scale-[0.97]"
              style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)' }}
              data-testid="button-deposit"
            >
              <Download className="w-[18px] h-[18px]" />
              Deposit
            </button>
            <button
              onClick={() => setShowWithdraw(true)}
              className="group h-[52px] rounded-2xl font-bold text-sm flex items-center justify-center gap-2.5 text-white transition-all active:scale-[0.97]"
              style={{ background: 'rgba(255,255,255,0.2)', border: '1px solid rgba(255,255,255,0.25)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.15)' }}
              data-testid="button-withdraw"
            >
              <Upload className="w-[18px] h-[18px]" />
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-4">
        <div className="flex items-center justify-between flex-wrap gap-3">
          <h2 className="text-base font-bold text-foreground">Transaction History</h2>
          <div className="flex items-center gap-1.5 flex-wrap">
            {[
              { key: "all", label: "All" },
              { key: "credit", label: "Deposits" },
              { key: "debit", label: "Withdrawals" },
              { key: "purchase", label: "Purchases" },
              { key: "prize", label: "Prizes" },
              { key: "commission", label: "Commissions" },
            ].map(f => (
              <button
                key={f.key}
                onClick={() => { setTxFilter(f.key); setTxPage(1); }}
                className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${txFilter === f.key ? 'bg-primary text-white shadow-sm' : 'bg-muted/60 text-muted-foreground hover:bg-muted'}`}
                data-testid={`filter-${f.key}`}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <p className="text-[11px] text-muted-foreground font-semibold">{filteredTx.length} transaction{filteredTx.length !== 1 ? "s" : ""}</p>

        {(() => {
          const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(filteredTx, TX_PER_PAGE);
          const paginatedTx = getPageItems(txPage);
          
          if (isLoading) return (
            <div className="space-y-2">
              {Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-[68px] w-full rounded-2xl" />)}
            </div>
          );
          if (filteredTx.length === 0) return (
            <div className="text-center py-16">
              <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                <Clock className="w-7 h-7 text-muted-foreground/30" />
              </div>
              <p className="font-bold text-sm text-muted-foreground">No transactions yet</p>
              <p className="text-xs mt-1 text-muted-foreground/60">Deposit funds to get started</p>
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
                        <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(tx.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}</p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className={`font-black text-sm ${TX_COLORS[tx.type]}`}>{isIncoming ? "+" : "-"}{parseFloat(tx.amount).toFixed(2)}</p>
                          <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider text-right">{TX_LABELS[tx.type] || tx.type}</p>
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

      {/* Deposit Dialog */}
      <Dialog open={showDeposit} onOpenChange={setShowDeposit}>
        <DialogContent className="sm:max-w-[420px] p-0 gap-0 rounded-3xl overflow-hidden bg-white border-border/60 shadow-2xl">
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="font-black text-xl text-center text-foreground">Deposit USDT</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center mt-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-amber-700 text-[10px] font-bold uppercase tracking-widest">BEP20 Network</span>
              </div>
            </div>
          </div>

          <div className="p-6 space-y-5">
            {user?.depositAddress ? (
              <>
                <div className="flex justify-center">
                  <div className="p-5 rounded-2xl bg-white border border-border shadow-lg">
                    <QRCodeSVG value={user.depositAddress} size={160} level="H" includeMargin={false} />
                  </div>
                </div>

                <div>
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest text-center mb-2.5">Wallet Address</p>
                  <div className="flex items-center gap-2 p-3.5 rounded-xl bg-muted/50 border border-border">
                    <p className="font-mono text-[11px] break-all text-foreground/70 flex-1 leading-relaxed" data-testid="text-deposit-address">{user.depositAddress}</p>
                    <button
                      className="shrink-0 w-10 h-10 rounded-xl bg-white border border-border flex items-center justify-center transition-colors hover:bg-muted"
                      onClick={copyAddress}
                      data-testid="button-copy-address"
                    >
                      <Copy className="w-4 h-4 text-muted-foreground" />
                    </button>
                  </div>
                </div>

                {depositStatus && (
                  <div className={`rounded-xl p-3.5 flex items-start gap-2.5 border ${
                    depositStatus.status === "success" ? "bg-emerald-50 border-emerald-200" :
                    depositStatus.status === "found" ? "bg-blue-50 border-blue-200" :
                    depositStatus.status === "insufficient" ? "bg-amber-50 border-amber-200" :
                    "bg-muted/50 border-border"
                  }`}>
                    {depositStatus.status === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : depositStatus.status === "insufficient" ? (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <RefreshCw className="w-4 h-4 text-blue-600 shrink-0 mt-0.5 animate-spin" />
                    )}
                    <p className={`text-[11px] font-medium leading-relaxed ${
                      depositStatus.status === "success" ? "text-emerald-700" :
                      depositStatus.status === "insufficient" ? "text-amber-700" :
                      "text-blue-700"
                    }`}>
                      {depositStatus.message}
                    </p>
                  </div>
                )}

                <button
                  onClick={checkDeposit}
                  disabled={isChecking || isProcessing}
                  className="w-full h-12 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all disabled:opacity-50"
                  style={{ background: 'linear-gradient(135deg, #059669 0%, #047857 100%)', boxShadow: '0 6px 20px -6px rgba(5,150,105,0.4)' }}
                  data-testid="button-check-deposit"
                >
                  {isChecking || isProcessing ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <Search className="w-4 h-4" />
                  )}
                  {isChecking ? "Checking Balance..." : isProcessing ? "Processing Deposit..." : "Check Deposit"}
                </button>

                <div className="rounded-xl p-3.5 flex items-start gap-2.5 bg-amber-50 border border-amber-200">
                  <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                  <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                    Only send USDT on the BEP20 (BSC) network. Minimum deposit: 1 USDT. After sending, click "Check Deposit" to credit your balance.
                  </p>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <div className="w-16 h-16 rounded-2xl bg-muted mx-auto mb-4 flex items-center justify-center">
                  <QrCode className="w-7 h-7 text-muted-foreground/30" />
                </div>
                <p className="font-bold text-sm text-muted-foreground">No deposit address assigned</p>
                <p className="text-xs mt-1 text-muted-foreground/60">Contact support for assistance</p>
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>

      {/* Withdraw Dialog */}
      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="sm:max-w-[420px] p-0 gap-0 rounded-3xl overflow-hidden bg-white border-border/60 shadow-2xl">
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="font-black text-xl text-center text-foreground">Withdraw USDT</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center mt-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-blue-50 border border-blue-200">
                <div className="w-2 h-2 rounded-full bg-blue-500 animate-pulse" />
                <span className="text-blue-700 text-[10px] font-bold uppercase tracking-widest">BEP20 Network</span>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-5">
            <div className="rounded-xl p-4 text-center bg-muted/50 border border-border">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Available Balance</p>
              <p className="text-3xl font-black text-foreground">{parseFloat(user?.walletBalance || "0").toFixed(2)}</p>
              <p className="text-xs text-muted-foreground font-bold mt-0.5">USDT</p>
            </div>

            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Amount (USDT)</Label>
              <Input
                type="number"
                value={withdrawAmount}
                onChange={(e) => setWithdrawAmount(e.target.value)}
                placeholder="0.00"
                min="1"
                step="0.01"
                className="h-12 rounded-xl text-lg font-bold"
                data-testid="input-withdraw-amount"
              />
              <button
                className="text-[10px] text-primary font-bold uppercase tracking-wider"
                onClick={() => setWithdrawAmount(user?.walletBalance || "0")}
              >
                Max
              </button>
            </div>

            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground">Wallet Address (BEP20)</Label>
              <Input
                value={withdrawAddress}
                onChange={(e) => setWithdrawAddress(e.target.value)}
                placeholder="0x..."
                className="h-12 rounded-xl font-mono text-sm"
                data-testid="input-withdraw-address"
              />
            </div>

            <button
              onClick={handleWithdraw}
              disabled={isWithdrawing || !withdrawAmount || !withdrawAddress}
              className="w-full h-12 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4)' }}
              data-testid="button-confirm-withdraw"
            >
              {isWithdrawing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              {isWithdrawing ? "Processing..." : "Confirm Withdrawal"}
            </button>

            <div className="rounded-xl p-3.5 flex items-start gap-2.5 bg-amber-50 border border-amber-200">
              <Shield className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <p className="text-[11px] text-amber-700 font-medium leading-relaxed">
                Ensure the wallet address is correct and supports BEP20 (BSC). Withdrawals are processed immediately and cannot be reversed.
              </p>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transaction Detail Dialog */}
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
                  <p className={`text-4xl font-black tracking-tight ${TX_COLORS[selectedTx.type]}`}>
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
                      <span className={`text-[13px] font-semibold text-foreground text-right ml-4 ${row.mono ? 'font-mono text-muted-foreground' : ''}`}>{row.value}</span>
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
