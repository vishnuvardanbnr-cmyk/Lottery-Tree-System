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
  Zap,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";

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

  const { data: transactions = [], isLoading: loadingTx } = useQuery<WalletTransaction[]>({
    queryKey: ["/api/users/wallet/transactions"],
  });

  const { data: myTickets = [], isLoading: loadingTickets } = useQuery<(LotteryTicket & { lottery: Lottery })[]>({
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
    {
      title: "Balance",
      value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`,
      sub: "USDT",
      icon: Wallet,
      color: "text-emerald-500",
      bg: "bg-emerald-500/10",
    },
    {
      title: "Tickets",
      value: activeTickets.toString(),
      sub: "active",
      icon: Ticket,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Team",
      value: totalTeamMembers.toString(),
      sub: "members",
      icon: Users,
      color: "text-violet-500",
      bg: "bg-violet-500/10",
    },
    {
      title: "Earnings",
      value: `${parseFloat(user?.walletBalance || "0").toFixed(2)}`,
      sub: "USDT",
      icon: TrendingUp,
      color: "text-amber-500",
      bg: "bg-amber-500/10",
    },
  ];

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="bg-gradient-to-br from-primary/90 via-primary to-purple-800 px-4 pt-5 pb-6 md:px-6 md:pt-6 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-yellow-300 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <p className="text-white/70 text-sm">Welcome back</p>
              <h1 className="text-xl md:text-2xl font-bold text-white">
                {user?.name?.split(" ")[0] || "User"}
              </h1>
            </div>
            <Badge className="bg-white/15 text-white border-white/20 font-mono text-xs backdrop-blur-sm">
              {user?.userId}
            </Badge>
          </div>
          <div className="flex items-center gap-3 bg-white/10 rounded-xl p-3 backdrop-blur-sm border border-white/10">
            <div className="flex-1 min-w-0">
              <p className="text-white/60 text-xs">Referral Code</p>
              <p className="text-white font-bold font-mono text-lg tracking-widest">
                {user?.referralCode}
              </p>
            </div>
            <Button
              onClick={copyReferralCode}
              size="sm"
              variant="secondary"
              className="bg-white/20 text-white border-0 hover:bg-white/30 shrink-0"
              data-testid="button-copy-referral"
            >
              <Copy className="w-3.5 h-3.5 mr-1.5" />
              Copy
            </Button>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((stat) => (
            <Card key={stat.title} className="hover-elevate">
              <CardContent className="p-3.5 md:p-4">
                <div className="flex items-center justify-between mb-2">
                  <p className="text-xs text-muted-foreground font-medium">{stat.title}</p>
                  <div className={`w-7 h-7 md:w-8 md:h-8 rounded-lg ${stat.bg} flex items-center justify-center`}>
                    <stat.icon className={`w-3.5 h-3.5 md:w-4 md:h-4 ${stat.color}`} />
                  </div>
                </div>
                <p className="text-lg md:text-xl font-bold leading-none">{stat.value}</p>
                <p className="text-[11px] text-muted-foreground mt-0.5">{stat.sub}</p>
              </CardContent>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 px-4 py-3 md:px-6 md:py-4">
              <CardTitle className="text-sm font-semibold">Active Lotteries</CardTitle>
              <Link href="/lottery">
                <Button variant="ghost" size="sm" className="text-xs h-8 px-2">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-4 pb-4 md:px-6 md:pb-6 space-y-2.5">
              {loadingLotteries ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-14 w-full rounded-lg" />
                ))
              ) : lotteries.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Ticket className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No active lotteries</p>
                </div>
              ) : (
                lotteries.slice(0, 3).map((lottery) => (
                  <Link key={lottery.id} href={`/lottery/${lottery.id}`}>
                    <div className="flex items-center gap-3 p-3 rounded-xl bg-muted/40 hover-elevate cursor-pointer transition-all">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-primary/20 to-violet-500/20 flex items-center justify-center shrink-0">
                        <Trophy className="w-5 h-5 text-primary" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm truncate">{lottery.title}</p>
                        <p className="text-xs text-muted-foreground">
                          {lottery.soldTickets}/{lottery.maxTickets} sold
                        </p>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="font-bold text-sm">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                        <p className="text-[11px] text-muted-foreground">{lottery.currency}</p>
                      </div>
                    </div>
                  </Link>
                ))
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-1 px-4 py-3 md:px-6 md:py-4">
              <CardTitle className="text-sm font-semibold">Recent Activity</CardTitle>
              <Link href="/wallet">
                <Button variant="ghost" size="sm" className="text-xs h-8 px-2">
                  View All <ArrowRight className="w-3 h-3 ml-1" />
                </Button>
              </Link>
            </CardHeader>
            <CardContent className="px-4 pb-4 md:px-6 md:pb-6 space-y-2.5">
              {loadingTx ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-lg" />
                ))
              ) : transactions.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="w-8 h-8 mx-auto mb-2 opacity-20" />
                  <p className="text-sm">No transactions yet</p>
                </div>
              ) : (
                transactions.slice(0, 5).map((tx) => (
                  <div key={tx.id} className="flex items-center gap-3">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                        tx.type === "credit" || tx.type === "prize"
                          ? "bg-emerald-500/10"
                          : "bg-red-500/10"
                      }`}
                    >
                      {tx.type === "credit" || tx.type === "prize" ? (
                        <CheckCircle className="w-4 h-4 text-emerald-500" />
                      ) : (
                        <ArrowRight className="w-4 h-4 text-red-500" />
                      )}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{tx.description}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(tx.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <p
                      className={`font-bold text-sm shrink-0 ${
                        tx.type === "credit" || tx.type === "prize"
                          ? "text-emerald-500"
                          : "text-red-500"
                      }`}
                    >
                      {tx.type === "credit" || tx.type === "prize" ? "+" : "-"}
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
