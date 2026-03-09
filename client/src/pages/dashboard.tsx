import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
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
  CheckCircle,
  Timer,
  Sparkles,
  ArrowDownLeft,
  ArrowUpRight,
  ChevronRight,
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
    <div className="grid grid-cols-4 gap-2" data-testid="countdown-timer">
      {[
        { value: timeLeft.days, label: "Days" },
        { value: timeLeft.hours, label: "Hrs" },
        { value: timeLeft.minutes, label: "Min" },
        { value: timeLeft.seconds, label: "Sec" },
      ].map((item) => (
        <div key={item.label} className="rounded-xl p-2.5 text-center" style={{ background: 'rgba(0,0,0,0.3)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <p className="text-2xl md:text-3xl font-black text-white font-mono leading-none" style={{ fontVariantNumeric: 'tabular-nums' }}>
            {item.value.toString().padStart(2, "0")}
          </p>
          <p className="text-[9px] text-white/30 font-bold mt-1 uppercase tracking-widest">{item.label}</p>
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

  const { data: latestLottery, isLoading: loadingLatest } = useQuery<Lottery | null>({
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

  const totalTeamMembers = teamData?.stats?.reduce((sum, s) => sum + s.count, 0) || 0;
  const activeTickets = myTickets.filter((t) => t.status === "purchased").length;

  const copyReferralCode = () => {
    if (!user?.referralCode) return;
    navigator.clipboard.writeText(user.referralCode);
    toast({ title: "Referral code copied!" });
  };

  const stats = [
    { title: "Balance", value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`, sub: "USDT", icon: Wallet, color: "text-emerald-400", bg: "rgba(16,185,129,0.12)", borderColor: "rgba(16,185,129,0.15)" },
    { title: "Tickets", value: activeTickets.toString(), sub: "active", icon: Ticket, color: "text-blue-400", bg: "rgba(59,130,246,0.12)", borderColor: "rgba(59,130,246,0.15)" },
    { title: "Team", value: totalTeamMembers.toString(), sub: "members", icon: Users, color: "text-orange-400", bg: "rgba(249,115,22,0.12)", borderColor: "rgba(249,115,22,0.15)" },
    { title: "Earnings", value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`, sub: "USDT", icon: TrendingUp, color: "text-amber-400", bg: "rgba(245,158,11,0.12)", borderColor: "rgba(245,158,11,0.15)" },
  ];

  return (
    <div className="max-w-6xl mx-auto">
      <div className="hero-gradient px-5 pt-7 pb-6 md:px-8 md:pt-9 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center justify-between mb-6">
            <div>
              <p className="text-white/30 text-[11px] font-semibold uppercase tracking-widest">Welcome back</p>
              <h1 className="text-2xl md:text-3xl font-black text-white mt-1 tracking-tight">
                {user?.name?.split(" ")[0] || "User"}
              </h1>
            </div>
            <Badge className="text-white/60 border-white/10 font-mono text-[10px] px-3 py-1.5 rounded-xl" style={{ background: 'rgba(255,255,255,0.06)', backdropFilter: 'blur(8px)' }}>
              {user?.userId}
            </Badge>
          </div>
          <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}>
            <div className="flex items-center justify-between gap-3">
              <div className="flex-1 min-w-0">
                <p className="text-white/25 text-[10px] font-bold uppercase tracking-widest">Referral Code</p>
                <p className="text-white font-black font-mono text-xl tracking-[0.2em] mt-1">
                  {user?.referralCode}
                </p>
              </div>
              <button
                onClick={copyReferralCode}
                className="shrink-0 h-10 px-5 rounded-xl font-bold text-xs text-white/80 flex items-center gap-2 transition-all active:scale-95"
                style={{ background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.08)' }}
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
          {stats.map((stat) => (
            <div key={stat.title} className="stat-card rounded-2xl p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-[10px] text-white/30 font-bold uppercase tracking-widest">{stat.title}</p>
                <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: stat.bg, border: `1px solid ${stat.borderColor}` }}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-2xl font-black leading-none tracking-tight" style={{ fontVariantNumeric: 'tabular-nums' }}>{stat.value}</p>
              <p className="text-[10px] text-white/20 mt-1.5 font-semibold uppercase tracking-wider">{stat.sub}</p>
            </div>
          ))}
        </div>

        {loadingLatest ? (
          <Skeleton className="h-52 w-full rounded-2xl" />
        ) : latestLottery ? (
          <div className="rounded-2xl overflow-hidden" style={{ background: 'linear-gradient(135deg, #1a0808 0%, #2d0e0e 40%, #1a0d06 100%)', border: '1px solid rgba(185,28,28,0.2)', boxShadow: '0 8px 32px -8px rgba(185,28,28,0.3)' }}>
            <div className="p-5 md:p-7 relative overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute top-[-30%] right-[-10%] w-[50%] h-[80%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(185,28,28,0.15) 0%, transparent 70%)' }} />
                <div className="absolute bottom-[-20%] left-[-10%] w-[40%] h-[60%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.08) 0%, transparent 70%)' }} />
              </div>
              <div className="relative">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full mb-4" style={{ background: 'rgba(245,158,11,0.08)', border: '1px solid rgba(245,158,11,0.15)' }}>
                  <Timer className="w-3 h-3 text-amber-400" />
                  <span className="text-amber-400/80 text-[10px] font-bold uppercase tracking-widest">Next Draw</span>
                </div>
                <h3 className="text-xl md:text-2xl font-black text-white mb-1" data-testid="text-latest-lottery-title">
                  {latestLottery.title}
                </h3>
                <p className="text-white/30 text-sm mb-5 line-clamp-1">{latestLottery.description}</p>

                {latestLottery.drawDate ? (
                  <CountdownTimer drawDate={latestLottery.drawDate as unknown as string} />
                ) : (
                  <p className="text-white/40 text-sm">Draw date to be announced</p>
                )}

                <div className="flex items-center justify-between mt-5 pt-5" style={{ borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div>
                    <p className="text-white/20 text-[10px] font-bold uppercase tracking-widest">Prize Pool</p>
                    <p className="text-white font-black text-lg mt-0.5">{parseFloat(latestLottery.prizePool).toFixed(2)} <span className="text-white/30 text-sm font-bold">{latestLottery.currency}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/20 text-[10px] font-bold uppercase tracking-widest">Tickets</p>
                    <p className="text-white font-black text-lg mt-0.5">{latestLottery.soldTickets}<span className="text-white/25 font-bold">/{latestLottery.maxTickets}</span></p>
                  </div>
                  <Link href={`/lottery/${latestLottery.id}`}>
                    <button
                      className="font-bold h-11 px-6 rounded-xl text-sm flex items-center gap-2 text-white active:scale-95 transition-all"
                      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)', boxShadow: '0 8px 24px -6px rgba(245,158,11,0.4), inset 0 1px 0 rgba(255,255,255,0.15)' }}
                      data-testid="button-buy-latest"
                    >
                      <Sparkles className="w-4 h-4" />
                      Buy Ticket
                    </button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 className="text-sm font-bold">Active Lotteries</h3>
              <Link href="/lottery">
                <button className="text-[11px] font-semibold text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
            <div className="p-4 space-y-2">
              {loadingLotteries ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />))
              : lotteries.length === 0 ? (
                <div className="text-center py-10">
                  <Ticket className="w-8 h-8 mx-auto mb-2 text-white/8" />
                  <p className="text-sm font-medium text-white/25">No active lotteries</p>
                </div>
              ) : (
                lotteries.slice(0, 3).map((lottery) => (
                  <Link key={lottery.id} href={`/lottery/${lottery.id}`}>
                    <div className="flex items-center gap-3.5 p-3.5 rounded-xl cursor-pointer transition-all duration-150 active:scale-[0.99]" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(185,28,28,0.1)', border: '1px solid rgba(185,28,28,0.12)' }}>
                        <Trophy className="w-5 h-5 text-red-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[13px] truncate">{lottery.title}</p>
                        <p className="text-[10px] text-white/25 font-medium mt-0.5">
                          {lottery.soldTickets}/{lottery.maxTickets} sold
                        </p>
                      </div>
                      <div className="text-right shrink-0 flex items-center gap-2">
                        <div>
                          <p className="font-black text-sm">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                          <p className="text-[9px] text-white/20 font-medium">{lottery.currency}</p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-white/10" />
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </div>
          </div>

          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="flex items-center justify-between px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
              <h3 className="text-sm font-bold">Recent Activity</h3>
              <Link href="/wallet">
                <button className="text-[11px] font-semibold text-white/30 hover:text-white/60 flex items-center gap-1 transition-colors">
                  View All <ArrowRight className="w-3 h-3" />
                </button>
              </Link>
            </div>
            <div className="p-4 space-y-1">
              {loadingTx ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-14 w-full rounded-xl" />))
              : transactions.length === 0 ? (
                <div className="text-center py-10">
                  <Clock className="w-8 h-8 mx-auto mb-2 text-white/8" />
                  <p className="text-sm font-medium text-white/25">No transactions yet</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx) => {
                  const isIncoming = tx.type === "credit" || tx.type === "prize" || tx.type === "commission";
                  return (
                    <div key={tx.id} className="flex items-center gap-3 py-3 px-1">
                      <div className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 ${
                        isIncoming ? "bg-emerald-500/10" : tx.type === "commission" ? "bg-orange-500/10" : "bg-red-500/10"
                      }`}>
                        {isIncoming ? (
                          <ArrowDownLeft className="w-4 h-4 text-emerald-400" />
                        ) : (
                          <ArrowUpRight className="w-4 h-4 text-red-400" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-semibold truncate">{tx.description}</p>
                        <p className="text-[10px] text-white/20 font-medium mt-0.5">
                          {new Date(tx.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
                        </p>
                      </div>
                      <p className={`font-black text-sm shrink-0 ${
                        isIncoming ? "text-emerald-400" : tx.type === "commission" ? "text-orange-400" : "text-red-400"
                      }`}>
                        {isIncoming ? "+" : "-"}
                        {parseFloat(tx.amount).toFixed(2)}
                      </p>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
