import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/lib/auth";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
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
        <div key={item.label} className="rounded-xl p-2.5 text-center border border-white/[0.08]" style={{ background: 'rgba(0,0,0,0.25)' }}>
          <p className="text-2xl md:text-3xl font-extrabold text-white font-mono leading-none">
            {item.value.toString().padStart(2, "0")}
          </p>
          <p className="text-[10px] text-white/40 font-semibold mt-1 uppercase tracking-wider">{item.label}</p>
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
    { title: "Balance", value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`, sub: "USDT", icon: Wallet, color: "text-emerald-400", bg: "from-emerald-500/20 to-emerald-600/10" },
    { title: "Tickets", value: activeTickets.toString(), sub: "active", icon: Ticket, color: "text-blue-400", bg: "from-blue-500/20 to-blue-600/10" },
    { title: "Team", value: totalTeamMembers.toString(), sub: "members", icon: Users, color: "text-orange-400", bg: "from-orange-500/20 to-orange-600/10" },
    { title: "Earnings", value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`, sub: "USDT", icon: TrendingUp, color: "text-amber-400", bg: "from-amber-500/20 to-amber-600/10" },
  ];

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="hero-gradient px-5 pt-6 pb-7 md:px-8 md:pt-8 md:pb-10 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-orange-500/15 blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-red-400/10 blur-[60px]" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div>
              <p className="text-white/50 text-xs font-medium uppercase tracking-wider">Welcome back</p>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white mt-1">
                {user?.name?.split(" ")[0] || "User"}
              </h1>
            </div>
            <Badge className="bg-white/10 text-white/80 border-white/10 font-mono text-[11px] backdrop-blur-sm px-3 py-1">
              {user?.userId}
            </Badge>
          </div>
          <div className="flex items-center gap-3 rounded-2xl p-4 border border-white/[0.08]" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <div className="flex-1 min-w-0">
              <p className="text-white/40 text-[11px] font-semibold uppercase tracking-wider">Referral Code</p>
              <p className="text-white font-extrabold font-mono text-xl tracking-[0.2em] mt-1">
                {user?.referralCode}
              </p>
            </div>
            <Button
              onClick={copyReferralCode}
              size="sm"
              className="bg-white/15 text-white border-0 hover:bg-white/25 shrink-0 h-9 px-4 rounded-xl font-semibold text-xs backdrop-blur-sm"
              data-testid="button-copy-referral"
            >
              <Copy className="w-3.5 h-3.5 mr-1.5" />
              Copy
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-6">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate border-transparent bg-card/80">
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-3">
                  <p className="text-[11px] text-muted-foreground font-semibold uppercase tracking-wider">{stat.title}</p>
                  <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-4 h-4 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-xl md:text-2xl font-extrabold leading-none tracking-tight">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground mt-1 font-medium">{stat.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        {loadingLatest ? (
          <Skeleton className="h-52 w-full rounded-2xl" />
        ) : latestLottery ? (
          <div className="rounded-2xl overflow-hidden glow-red" style={{ background: 'linear-gradient(135deg, #7f1d1d 0%, #991b1b 40%, #92400e 100%)' }}>
            <div className="p-5 md:p-7 relative overflow-hidden">
              <div className="absolute inset-0">
                <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-amber-400/10 blur-[60px]" />
              </div>
              <div className="relative">
                <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-white/10 mb-4" style={{ background: 'rgba(255,255,255,0.06)' }}>
                  <Timer className="w-3 h-3 text-amber-300" />
                  <span className="text-white/70 text-[10px] font-bold uppercase tracking-widest">Next Draw</span>
                </div>
                <h3 className="text-xl md:text-2xl font-extrabold text-white mb-1" data-testid="text-latest-lottery-title">
                  {latestLottery.title}
                </h3>
                <p className="text-white/50 text-sm mb-5 line-clamp-1">{latestLottery.description}</p>

                {latestLottery.drawDate ? (
                  <CountdownTimer drawDate={latestLottery.drawDate as unknown as string} />
                ) : (
                  <p className="text-white/40 text-sm">Draw date to be announced</p>
                )}

                <div className="flex items-center justify-between mt-5 pt-5 border-t border-white/[0.08]">
                  <div>
                    <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest">Prize Pool</p>
                    <p className="text-white font-extrabold text-lg mt-0.5">{parseFloat(latestLottery.prizePool).toFixed(2)} <span className="text-white/60 text-sm font-bold">{latestLottery.currency}</span></p>
                  </div>
                  <div className="text-right">
                    <p className="text-white/35 text-[10px] font-semibold uppercase tracking-widest">Tickets</p>
                    <p className="text-white font-extrabold text-lg mt-0.5">{latestLottery.soldTickets}<span className="text-white/40 font-bold">/{latestLottery.maxTickets}</span></p>
                  </div>
                  <Link href={`/lottery/${latestLottery.id}`}>
                    <Button
                      className="font-bold h-11 px-6 rounded-xl text-sm shadow-lg shadow-amber-900/30"
                      style={{ background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)' }}
                      data-testid="button-buy-latest"
                    >
                      <Sparkles className="w-4 h-4 mr-1.5" />
                      Buy Ticket
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        ) : null}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <Card className="border-transparent bg-card/80">
            <CardHeader className="flex flex-row items-center justify-between gap-1 px-5 py-4">
              <CardTitle className="text-sm font-bold">Active Lotteries</CardTitle>
              <Link href="/lottery">
                <Button variant="ghost" size="sm" className="text-[11px] h-7 px-2 font-semibold text-muted-foreground hover:text-foreground">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-2">
              {loadingLotteries ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />))
              : lotteries.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Ticket className="w-8 h-8 mx-auto mb-2 opacity-15" />
                  <p className="text-sm font-medium">No active lotteries</p>
                </div>
              ) : (
                lotteries.slice(0, 3).map((lottery) => (
                  <Link key={lottery.id} href={`/lottery/${lottery.id}`}>
                    <div className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.03] hover:bg-white/[0.06] border border-white/[0.04] cursor-pointer transition-all duration-200">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/15 to-orange-500/10 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-red-400" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-sm truncate">{lottery.title}</p>
                        <p className="text-[11px] text-muted-foreground font-medium">
                          {lottery.soldTickets}/{lottery.maxTickets} sold
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-extrabold text-sm">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                        <p className="text-[10px] text-muted-foreground font-medium">{lottery.currency}</p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card className="border-transparent bg-card/80">
            <CardHeader className="flex flex-row items-center justify-between gap-1 px-5 py-4">
              <CardTitle className="text-sm font-bold">Recent Activity</CardTitle>
              <Link href="/wallet">
                <Button variant="ghost" size="sm" className="text-[11px] h-7 px-2 font-semibold text-muted-foreground hover:text-foreground">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-5 pb-5 space-y-2">
              {loadingTx ? (
                Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-12 w-full rounded-xl" />))
              : transactions.length === 0 ? (
                <div className="text-center py-10 text-muted-foreground">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-15" />
                  <p className="text-sm font-medium">No transactions yet</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3 py-2.5">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                      tx.type === "credit" || tx.type === "prize" ? "bg-emerald-500/10" : tx.type === "commission" ? "bg-orange-500/10" : "bg-red-500/10"
                    }`}>
                      {tx.type === "credit" || tx.type === "prize" ? (
                        <CheckCircle className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-red-400" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold truncate">{tx.description}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p className={`font-extrabold text-sm shrink-0 ${
                      tx.type === "credit" || tx.type === "prize" ? "text-emerald-400" : tx.type === "commission" ? "text-orange-400" : "text-red-400"
                    }`}>
                      {tx.type === "credit" || tx.type === "prize" || tx.type === "commission" ? "+" : "-"}
                      {parseFloat(tx.amount).toFixed(2)}
                    </p>
                  </div>
                ))
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
