import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { Lottery, WalletTransaction, LotteryTicket } from "@shared/schema";
import { Link } from "wouter";
import {
  Wallet,
  Ticket,
  Users,
  TrendingUp,
  Copy,
  Trophy,
  ArrowRight,
  Clock,
  Timer,
  Sparkles,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
  Hash,
  FileText,
  Calendar,
  Tag,
  Link2,
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

function CountdownTimer({ drawDate }: { drawDate: string }) {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    const update = () => {
      const now = new Date().getTime();
      const target = new Date(drawDate).getTime();
      const diff = target - now;
      if (diff <= 0) {
        setTimeLeft({ days: 0, hours: 0, minutes: 0, seconds: 0 });
        return;
      }
      setTimeLeft({
        days: Math.floor(diff / (1000 * 60 * 60 * 24)),
        hours: Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60)),
        minutes: Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60)),
        seconds: Math.floor((diff % (1000 * 60)) / 1000),
      });
    };
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [drawDate]);

  return (
    <div className="grid grid-cols-4 gap-2.5" data-testid="countdown-timer">
      {[
        { value: timeLeft.days, label: "Days" },
        { value: timeLeft.hours, label: "Hours" },
        { value: timeLeft.minutes, label: "Min" },
        { value: timeLeft.seconds, label: "Sec" },
      ].map((item) => (
        <div key={item.label} className="rounded-xl py-3 px-2 text-center" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)' }}>
          <p className="text-[28px] md:text-[32px] font-black text-white font-mono leading-none" style={{ fontVariantNumeric: 'tabular-nums', textShadow: '0 2px 8px rgba(0,0,0,0.3)' }}>
            {item.value.toString().padStart(2, "0")}
          </p>
          <p className="text-[8px] text-white/40 font-bold mt-1.5 uppercase tracking-[0.2em]">{item.label}</p>
        </div>
      ))}
    </div>
  );
}

export default function DashboardPage() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: lotteries = [], isLoading: loadingLotteries } = useQuery<Lottery[]>({
    queryKey: ["/api/lotteries", "active"],
    queryFn: async () => {
      const res = await fetch("/api/lotteries?status=active");
      if (!res.ok) throw new Error("Failed to fetch lotteries");
      return res.json();
    },
  });

  const { data: featuredLotteries = [], isLoading: loadingLatest } = useQuery<Lottery[]>({
    queryKey: ["/api/lotteries/latest-active"],
  });

  const { data: transactions = [], isLoading: loadingTx } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const { data: myTickets = [] } = useQuery<(LotteryTicket & { lottery: Lottery })[]>({
    queryKey: ["/api/my-tickets"],
  });

  const { data: teamData } = useQuery<{ stats: { level: number; count: number; earnings: string }[] }>({
    queryKey: ["/api/users/referrals"],
  });

  const [selectedTx, setSelectedTx] = useState<WalletTransaction | null>(null);

  const totalTeamMembers = teamData?.stats?.reduce((sum, s) => sum + s.count, 0) || 0;
  const activeTickets = myTickets.filter((t) => t.status === "purchased").length;
  const totalEarnings = transactions
    .filter(t => t.type === "credit" || t.type === "prize" || t.type === "commission")
    .reduce((sum, t) => sum + parseFloat(t.amount), 0);

  const copyReferralCode = () => {
    if (!user?.referralCode) return;
    navigator.clipboard.writeText(user.referralCode);
    toast({ title: "Referral code copied!" });
  };

  return (
    <div className="max-w-6xl mx-auto">
      <div className="hero-gradient px-5 pt-7 pb-6 md:px-8 md:pt-9 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-start justify-between mb-5">
            <div>
              <p className="text-white/50 text-[10px] font-bold uppercase tracking-[0.25em] mb-1">Welcome back</p>
              <h1 className="text-[26px] md:text-3xl font-black text-white tracking-tight leading-tight">
                {user?.name || "User"}
              </h1>
            </div>
            <div className="shrink-0 px-3 py-2 rounded-xl" style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.12)' }}>
              <p className="text-white/80 font-mono text-[11px] font-bold tracking-wider" data-testid="text-user-id">{user?.userId}</p>
            </div>
          </div>

          <div className="rounded-2xl p-4 mb-1" style={{ background: 'rgba(255,255,255,0.08)', border: '1px solid rgba(255,255,255,0.1)' }}>
            <p className="text-white/40 text-[9px] font-bold uppercase tracking-[0.2em] mb-2">Referral Code</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-white font-black font-mono text-[22px] tracking-[0.25em] leading-none">
                {user?.referralCode}
              </p>
              <button
                onClick={copyReferralCode}
                className="shrink-0 h-10 px-5 rounded-xl font-bold text-[11px] text-white flex items-center gap-2 transition-all active:scale-95"
                style={{ background: 'linear-gradient(135deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0.12) 100%)', border: '1px solid rgba(255,255,255,0.18)', boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.1)' }}
                data-testid="button-copy-referral"
              >
                <Copy className="w-3.5 h-3.5" />
                Copy
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 py-5 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {[
            { title: "Balance", value: parseFloat(user?.walletBalance || "0").toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), sub: "USDT", icon: Wallet, color: "text-emerald-600", bg: "bg-emerald-50", borderColor: "border-emerald-100" },
            { title: "Tickets", value: activeTickets.toString(), sub: "Active", icon: Ticket, color: "text-blue-600", bg: "bg-blue-50", borderColor: "border-blue-100" },
            { title: "Team", value: totalTeamMembers.toString(), sub: "Members", icon: Users, color: "text-orange-600", bg: "bg-orange-50", borderColor: "border-orange-100" },
            { title: "Earnings", value: totalEarnings.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }), sub: "USDT", icon: TrendingUp, color: "text-amber-600", bg: "bg-amber-50", borderColor: "border-amber-100" },
          ].map((stat) => (
            <div key={stat.title} className="bg-white rounded-2xl border border-border/60 shadow-sm p-4 hover:shadow-md transition-shadow duration-200">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">{stat.title}</p>
                <div className={`w-9 h-9 rounded-xl ${stat.bg} ${stat.borderColor} border flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-[22px] font-black text-foreground leading-none tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>{stat.value}</p>
              <p className="text-[10px] text-muted-foreground mt-1.5 font-bold uppercase tracking-wider">{stat.sub}</p>
            </div>
          ))}
        </div>

        {loadingLatest ? (
          <Skeleton className="h-64 w-full rounded-2xl" />
        ) : featuredLotteries.length > 0 ? (
          <div className="space-y-4">
            {featuredLotteries.map((lottery, index) => (
              <div key={lottery.id} className="rounded-2xl overflow-hidden relative" style={{ background: 'linear-gradient(145deg, #991b1b 0%, #b91c1c 30%, #dc2626 60%, #ef4444 100%)' }}>
                <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: 'radial-gradient(circle at 20% 80%, white 1px, transparent 1px), radial-gradient(circle at 80% 20%, white 1px, transparent 1px)', backgroundSize: '40px 40px' }} />
                <div className="absolute top-0 right-0 w-48 h-48 opacity-10" style={{ background: 'radial-gradient(circle, rgba(251,191,36,0.6) 0%, transparent 70%)' }} />
                
                <div className="p-5 md:p-7 relative z-10">
                  <div className="flex items-center justify-between mb-4">
                    <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full" style={{ background: 'rgba(0,0,0,0.2)', border: '1px solid rgba(255,255,255,0.08)' }}>
                      {index === 0 ? (
                        <Zap className="w-3 h-3 text-amber-400" />
                      ) : (
                        <Timer className="w-3 h-3 text-white/60" />
                      )}
                      <span className="text-white/70 text-[10px] font-bold uppercase tracking-[0.15em]">
                        {index === 0 ? "Current Draw" : "Upcoming"}
                      </span>
                    </div>
                    <div className="px-2.5 py-1 rounded-lg" style={{ background: 'rgba(0,0,0,0.2)' }}>
                      <span className="text-white/50 text-[9px] font-bold uppercase tracking-wider">
                        {lottery.type === "custom" ? "Pick" : "Random"}
                      </span>
                    </div>
                  </div>

                  <h3 className="text-2xl md:text-[28px] font-black text-white mb-0.5 tracking-tight leading-tight" data-testid={`text-featured-lottery-${lottery.id}`}>
                    {lottery.title}
                  </h3>
                  {lottery.subtitle && (
                    <p className="text-white/40 text-sm font-medium mb-5 line-clamp-1">{lottery.subtitle}</p>
                  )}
                  {!lottery.subtitle && <div className="mb-5" />}

                  {lottery.drawDate ? (
                    <CountdownTimer drawDate={lottery.drawDate as unknown as string} />
                  ) : (
                    <p className="text-white/50 text-sm">Draw date to be announced</p>
                  )}

                  <div className="flex items-end justify-between mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.08)' }}>
                    <div className="flex gap-6">
                      <div>
                        <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.15em] mb-1">Prize Pool</p>
                        <p className="text-white font-black text-xl leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {parseFloat(lottery.prizePool).toFixed(2)}
                          <span className="text-white/40 text-xs font-bold ml-1">{lottery.currency}</span>
                        </p>
                      </div>
                      <div>
                        <p className="text-white/30 text-[9px] font-bold uppercase tracking-[0.15em] mb-1">Tickets</p>
                        <p className="text-white font-black text-xl leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {lottery.soldTickets}
                          <span className="text-white/30 font-bold">/{lottery.maxTickets}</span>
                        </p>
                      </div>
                    </div>
                    <Link href={`/lottery/${lottery.id}`}>
                      <button
                        className="font-bold h-12 px-7 rounded-xl text-sm flex items-center gap-2.5 text-white active:scale-[0.96] transition-all"
                        style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', boxShadow: '0 8px 24px -8px rgba(245,158,11,0.5), inset 0 1px 0 rgba(255,255,255,0.2)' }}
                        data-testid={`button-buy-featured-${lottery.id}`}
                      >
                        <Sparkles className="w-4 h-4" />
                        Buy Ticket
                      </button>
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground">Active Lotteries</h3>
              <Link href="/lottery">
                <button className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 transition-colors" data-testid="link-all-lotteries">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
            <div className="p-4 space-y-2">
              {loadingLotteries ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />))
              : lotteries.length === 0 ? (
                <div className="text-center py-10">
                  <Ticket className="w-8 h-8 mx-auto mb-2 text-muted-foreground/20" />
                  <p className="text-sm font-medium text-muted-foreground">No active lotteries</p>
                </div>
              ) : (
                lotteries.slice(0, 3).map((lottery) => (
                  <Link key={lottery.id} href={`/lottery/${lottery.id}`}>
                    <div className="flex items-center gap-3.5 p-3.5 rounded-xl cursor-pointer bg-muted/30 hover:bg-muted/60 border border-border/50 transition-all duration-150 active:scale-[0.99]" data-testid={`lottery-card-${lottery.id}`}>
                      <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-red-500" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[13px] text-foreground truncate">{lottery.title}</p>
                        <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                          {lottery.soldTickets}/{lottery.maxTickets} sold
                        </p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className="font-black text-sm text-foreground" style={{ fontVariantNumeric: 'tabular-nums' }}>{parseFloat(lottery.prizePool).toFixed(2)}</p>
                          <p className="text-[9px] text-muted-foreground font-medium">{lottery.currency}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/30" />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            <div className="flex items-center justify-between px-5 py-4 border-b border-border">
              <h3 className="text-sm font-bold text-foreground">Recent Activity</h3>
              <Link href="/transactions">
                <button className="text-[11px] font-bold text-primary hover:underline flex items-center gap-1 transition-colors" data-testid="link-all-transactions">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
            <div className="p-4 space-y-1">
              {loadingTx ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />))
              : transactions.length === 0 ? (
                <div className="text-center py-10">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-muted-foreground/20" />
                  <p className="text-sm font-medium text-muted-foreground">No transactions yet</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx) => {
                  const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";
                  return (
                    <button
                      key={tx.id}
                      className="w-full flex items-center gap-3 py-3 px-1 rounded-xl hover:bg-muted/50 transition-colors cursor-pointer text-left"
                      onClick={() => setSelectedTx(tx)}
                      data-testid={`activity-item-${tx.id}`}
                    >
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncoming ? "bg-emerald-50" : tx.type === "commission" ? "bg-orange-50" : "bg-red-50"
                      }`}>
                        {isIncoming ? (
                          <ArrowDownLeft className="w-4 h-4 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-red-600" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold text-foreground truncate">{tx.description}</p>
                        <p className="text-[10px] text-muted-foreground font-medium mt-0.5">
                          {new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <p className={`font-black text-sm shrink-0 ${
                        isIncoming ? "text-emerald-600" : "text-red-600"
                      }`} style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {isIncoming ? "+" : "-"}
                        {parseFloat(tx.amount).toFixed(2)}
                      </p>
                      <ChevronRight className="w-3.5 h-3.5 text-muted-foreground/30 shrink-0" />
                    </button>
                  );
                })
              )}
            </div>
          </div>

          <Dialog open={!!selectedTx} onOpenChange={(open) => !open && setSelectedTx(null)}>
            <DialogContent className="sm:max-w-[400px] p-0 gap-0 rounded-3xl overflow-hidden bg-white border-border/60 shadow-2xl">
              <DialogHeader className="p-6 pb-0">
                <DialogTitle className="text-base font-bold text-center">Transaction Details</DialogTitle>
              </DialogHeader>
              {selectedTx && (() => {
                const isIncoming = selectedTx.type === "credit" || selectedTx.type === "prize" || selectedTx.type === "commission";
                const typeLabels: Record<string, string> = {
                  credit: "Deposit", debit: "Withdrawal", prize: "Prize Won", purchase: "Purchase", commission: "Commission",
                };
                const typeColors: Record<string, string> = {
                  credit: "bg-emerald-50 text-emerald-700 border-emerald-200",
                  debit: "bg-red-50 text-red-700 border-red-200",
                  prize: "bg-amber-50 text-amber-700 border-amber-200",
                  purchase: "bg-blue-50 text-blue-700 border-blue-200",
                  commission: "bg-orange-50 text-orange-700 border-orange-200",
                };
                return (
                  <div className="p-6 space-y-5">
                    <div className="flex flex-col items-center py-3">
                      <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-3 ${
                        isIncoming ? "bg-emerald-50" : "bg-red-50"
                      }`}>
                        {isIncoming ? (
                          <ArrowDownLeft className="w-6 h-6 text-emerald-600" />
                        ) : (
                          <ArrowUpRight className="w-6 h-6 text-red-600" />
                        )}
                      </div>
                      <p className={`text-3xl font-black ${
                        isIncoming ? "text-emerald-600" : "text-red-600"
                      }`} style={{ fontVariantNumeric: 'tabular-nums' }}>
                        {isIncoming ? "+" : "-"}{parseFloat(selectedTx.amount).toFixed(2)} USDT
                      </p>
                      <Badge variant="outline" className={`mt-2.5 text-[10px] font-bold border ${typeColors[selectedTx.type] || ""}`}>
                        {typeLabels[selectedTx.type] || selectedTx.type}
                      </Badge>
                    </div>

                    <div className="rounded-2xl overflow-hidden bg-muted/30 border border-border">
                      {[
                        { icon: FileText, label: "Description", value: selectedTx.description || "—" },
                        { icon: Calendar, label: "Date & Time", value: `${new Date(selectedTx.createdAt).toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" })} at ${new Date(selectedTx.createdAt).toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" })}` },
                        { icon: Tag, label: "Type", value: typeLabels[selectedTx.type] || selectedTx.type },
                        ...(selectedTx.reference ? [{ icon: Link2, label: "Reference", value: selectedTx.reference, mono: true }] : []),
                        { icon: Hash, label: "Transaction ID", value: selectedTx.id.slice(0, 12) + "...", mono: true },
                      ].map((row, i, arr) => (
                        <div key={row.label} className={`flex items-center gap-3 px-4 py-3.5 ${i < arr.length - 1 ? 'border-b border-border' : ''}`}>
                          <row.icon className="w-4 h-4 text-muted-foreground shrink-0" />
                          <div className="flex-1 min-w-0">
                            <p className="text-[10px] text-muted-foreground font-semibold uppercase tracking-wider">{row.label}</p>
                            <p className={`text-[13px] font-semibold text-foreground mt-0.5 ${(row as any).mono ? 'font-mono text-xs' : ''}`}>{row.value}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })()}
            </DialogContent>
          </Dialog>
        </div>
      </div>
    </div>
  );
}
