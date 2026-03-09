import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import type { WalletTransaction } from "@shared/schema";
import { Wallet, ArrowUpRight, ArrowDownLeft, Clock, Copy, QrCode, Download, Upload, ChevronRight, Shield, Loader2, Search, CheckCircle2, AlertCircle, RefreshCw, ArrowLeftRight } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { Link } from "wouter";

export default function WalletPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [showDeposit, setShowDeposit] = useState(false);
  const [showWithdraw, setShowWithdraw] = useState(false);

  const [isChecking, setIsChecking] = useState(false);
  const [depositStatus, setDepositStatus] = useState<{ status: string; balance: string; message: string } | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);

  const [withdrawAmount, setWithdrawAmount] = useState("");
  const [withdrawAddress, setWithdrawAddress] = useState("");
  const [isWithdrawing, setIsWithdrawing] = useState(false);

  const { data: transactions = [], isLoading } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const depositWithdrawTx = transactions.filter(t => t.type === "credit" || t.type === "debit");
  const recentTx = depositWithdrawTx.slice(0, 5);

  const totalDeposits = transactions.filter(t => t.type === "credit").reduce((sum, t) => sum + parseFloat(t.amount), 0);
  const totalWithdrawals = transactions.filter(t => t.type === "debit").reduce((sum, t) => sum + parseFloat(t.amount), 0);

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

  const balance = parseFloat(user?.walletBalance || "0");

  return (
    <div className="max-w-4xl mx-auto">
      <div className="hero-gradient px-5 pt-8 pb-7 md:px-8 md:pt-10 md:pb-9 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-center mb-7">
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full mb-4" style={{ background: 'rgba(255,255,255,0.12)', border: '1px solid rgba(255,255,255,0.18)' }}>
              <div className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
              <span className="text-[10px] font-bold text-white/70 uppercase tracking-[0.2em]">Total Balance</span>
            </div>
            <div className="flex items-baseline justify-center gap-1">
              <span className="text-lg text-white/30 font-black self-start mt-2">$</span>
              <h1 className="text-[52px] md:text-[64px] font-black text-white leading-none tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {balance.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </h1>
            </div>
            <p className="text-white/30 text-[10px] font-bold mt-2 uppercase tracking-[0.4em]">USDT</p>
          </div>

          <div className="grid grid-cols-2 gap-3 mb-5">
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(52,211,153,0.25)' }}>
                  <ArrowDownLeft className="w-3.5 h-3.5 text-emerald-300" />
                </div>
                <span className="text-[9px] text-white/50 font-bold uppercase tracking-[0.15em]">Total Deposits</span>
              </div>
              <p className="text-white font-black text-[22px] tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {totalDeposits.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
            <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)', backdropFilter: 'blur(8px)' }}>
              <div className="flex items-center gap-2 mb-3">
                <div className="w-7 h-7 rounded-lg flex items-center justify-center" style={{ background: 'rgba(248,113,113,0.25)' }}>
                  <ArrowUpRight className="w-3.5 h-3.5 text-red-300" />
                </div>
                <span className="text-[9px] text-white/50 font-bold uppercase tracking-[0.15em]">Total Withdrawn</span>
              </div>
              <p className="text-white font-black text-[22px] tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>
                {totalWithdrawals.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <button
              onClick={() => { setShowDeposit(true); setDepositStatus(null); }}
              className="group h-[52px] rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2.5 text-white transition-all active:scale-[0.97]"
              style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.22)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' }}
              data-testid="button-deposit"
            >
              <Download className="w-[17px] h-[17px]" />
              Deposit
            </button>
            <button
              onClick={() => setShowWithdraw(true)}
              className="group h-[52px] rounded-2xl font-bold text-[13px] flex items-center justify-center gap-2.5 text-white transition-all active:scale-[0.97]"
              style={{ background: 'rgba(255,255,255,0.18)', border: '1px solid rgba(255,255,255,0.22)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.12)' }}
              data-testid="button-withdraw"
            >
              <Upload className="w-[17px] h-[17px]" />
              Withdraw
            </button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-base font-bold text-foreground">Recent Deposits & Withdrawals</h2>
          <Link
            href="/transactions"
            className="text-[11px] font-bold text-primary flex items-center gap-1 hover:underline"
            data-testid="link-view-all-transactions"
          >
            View All
            <ArrowLeftRight className="w-3 h-3" />
          </Link>
        </div>

        {isLoading ? (
          <div className="space-y-2">
            {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[68px] w-full rounded-2xl" />)}
          </div>
        ) : recentTx.length === 0 ? (
          <div className="text-center py-14">
            <div className="w-14 h-14 rounded-2xl bg-muted mx-auto mb-3 flex items-center justify-center">
              <Clock className="w-6 h-6 text-muted-foreground/30" />
            </div>
            <p className="font-bold text-sm text-muted-foreground">No deposits or withdrawals yet</p>
            <p className="text-xs mt-1 text-muted-foreground/60">Deposit USDT to get started</p>
          </div>
        ) : (
          <div className="space-y-2">
            {recentTx.map((tx) => {
              const isDeposit = tx.type === "credit";
              return (
                <div
                  key={tx.id}
                  className="flex items-center gap-3.5 p-4 rounded-2xl bg-white border border-border/60 shadow-sm"
                  data-testid={`tx-${tx.id}`}
                >
                  <div className={`w-11 h-11 rounded-xl flex items-center justify-center shrink-0 ${isDeposit ? 'bg-emerald-50' : 'bg-red-50'}`}>
                    {isDeposit ? (
                      <ArrowDownLeft className="w-5 h-5 text-emerald-600" />
                    ) : (
                      <ArrowUpRight className="w-5 h-5 text-red-600" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="font-semibold text-[13px] text-foreground truncate">{tx.description}</p>
                    <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                      {new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })} at {new Date(tx.createdAt).toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' })}
                    </p>
                  </div>
                  <div className="text-right shrink-0">
                    <p className={`font-black text-sm ${isDeposit ? 'text-emerald-600' : 'text-red-600'}`} style={{ fontVariantNumeric: 'tabular-nums' }}>
                      {isDeposit ? "+" : "-"}{parseFloat(tx.amount).toFixed(2)}
                    </p>
                    <p className="text-[9px] text-muted-foreground font-semibold uppercase tracking-wider">
                      {isDeposit ? "Deposit" : "Withdrawal"}
                    </p>
                  </div>
                </div>
              );
            })}

            {depositWithdrawTx.length > 5 && (
              <Link
                href="/transactions"
                className="flex items-center justify-center gap-2 p-3.5 rounded-2xl bg-muted/40 border border-border/40 text-sm font-semibold text-muted-foreground hover:bg-muted/60 transition-colors no-underline"
                data-testid="link-more-transactions"
              >
                View all {depositWithdrawTx.length} transactions
                <ChevronRight className="w-4 h-4" />
              </Link>
            )}
          </div>
        )}
      </div>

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
                    depositStatus.status === "found" ? "bg-amber-50 border-amber-200" :
                    depositStatus.status === "insufficient" ? "bg-amber-50 border-amber-200" :
                    "bg-muted/50 border-border"
                  }`}>
                    {depositStatus.status === "success" ? (
                      <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    ) : depositStatus.status === "insufficient" ? (
                      <AlertCircle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                    ) : (
                      <RefreshCw className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-spin" />
                    )}
                    <p className={`text-[11px] font-medium leading-relaxed ${
                      depositStatus.status === "success" ? "text-emerald-700" :
                      depositStatus.status === "insufficient" ? "text-amber-700" :
                      "text-amber-700"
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

      <Dialog open={showWithdraw} onOpenChange={setShowWithdraw}>
        <DialogContent className="sm:max-w-[420px] p-0 gap-0 rounded-3xl overflow-hidden bg-white border-border/60 shadow-2xl">
          <div className="p-6 pb-0">
            <DialogHeader>
              <DialogTitle className="font-black text-xl text-center text-foreground">Withdraw USDT</DialogTitle>
            </DialogHeader>
            <div className="flex justify-center mt-4">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-50 border border-amber-200">
                <div className="w-2 h-2 rounded-full bg-amber-500 animate-pulse" />
                <span className="text-amber-700 text-[10px] font-bold uppercase tracking-widest">BEP20 Network</span>
              </div>
            </div>
          </div>
          <div className="p-6 space-y-5">
            <div className="rounded-xl p-4 text-center bg-muted/50 border border-border">
              <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest mb-1">Available Balance</p>
              <p className="text-3xl font-black text-foreground" style={{ fontVariantNumeric: 'tabular-nums' }}>{balance.toFixed(2)}</p>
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
    </div>
  );
}
