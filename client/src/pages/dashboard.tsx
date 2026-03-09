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
      title: "Wallet Balance",
      value: `${parseFloat(user?.walletBalance || "0").toFixed(4)} USDT`,
      icon: Wallet,
      color: "text-green-500",
      bg: "bg-green-500/10",
    },
    {
      title: "Active Tickets",
      value: activeTickets.toString(),
      icon: Ticket,
      color: "text-blue-500",
      bg: "bg-blue-500/10",
    },
    {
      title: "Team Size",
      value: totalTeamMembers.toString(),
      icon: Users,
      color: "text-purple-500",
      bg: "bg-purple-500/10",
    },
    {
      title: "Total Earnings",
      value: `${parseFloat(user?.walletBalance || "0").toFixed(2)} USDT`,
      icon: TrendingUp,
      color: "text-yellow-500",
      bg: "bg-yellow-500/10",
    },
  ];

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold">
            Welcome back, {user?.name?.split(" ")[0] || "User"}!
          </h1>
          <p className="text-muted-foreground">Here's what's happening with your account</p>
        </div>
        <Badge variant="outline" className="font-mono text-sm px-3 py-1">
          {user?.userId}
        </Badge>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <Card key={stat.title} className="hover-elevate">
            <CardContent className="p-4">
              <div className="flex items-center justify-between mb-3">
                <p className="text-sm text-muted-foreground">{stat.title}</p>
                <div className={`w-8 h-8 rounded-md ${stat.bg} flex items-center justify-center`}>
                  <stat.icon className={`w-4 h-4 ${stat.color}`} />
                </div>
              </div>
              <p className="text-xl font-bold">{stat.value}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Referral Code Card */}
      <Card className="border-primary/20 bg-gradient-to-r from-primary/5 to-primary/10">
        <CardContent className="p-5">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <p className="text-sm font-medium text-muted-foreground mb-1">Your Referral Code</p>
              <p className="text-3xl font-bold font-mono tracking-widest text-primary">
                {user?.referralCode}
              </p>
              <p className="text-xs text-muted-foreground mt-1">
                Share this code to earn commissions from your team
              </p>
            </div>
            <Button onClick={copyReferralCode} variant="outline" data-testid="button-copy-referral">
              <Copy className="w-4 h-4 mr-2" />
              Copy Code
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Active Lotteries */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1">
            <CardTitle className="text-base">Active Lotteries</CardTitle>
            <Link href="/lottery">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingLotteries ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full" />
              ))
            ) : lotteries.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Ticket className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No active lotteries</p>
              </div>
            ) : (
              lotteries.slice(0, 3).map((lottery) => (
                <Link key={lottery.id} href={`/lottery/${lottery.id}`}>
                  <div className="flex items-center gap-3 p-3 rounded-md bg-muted/40 hover-elevate cursor-pointer">
                    <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                      <Trophy className="w-5 h-5 text-primary" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{lottery.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {lottery.soldTickets}/{lottery.maxTickets} tickets sold
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="font-bold text-sm">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                      <p className="text-xs text-muted-foreground">{lottery.currency}</p>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </CardContent>
        </Card>

        {/* Recent Transactions */}
        <Card>
          <CardHeader className="flex flex-row items-center justify-between gap-1">
            <CardTitle className="text-base">Recent Activity</CardTitle>
            <Link href="/wallet">
              <Button variant="ghost" size="sm">
                View All <ArrowRight className="w-3 h-3 ml-1" />
              </Button>
            </Link>
          </CardHeader>
          <CardContent className="space-y-3">
            {loadingTx ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))
            ) : transactions.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                <Clock className="w-8 h-8 mx-auto mb-2 opacity-30" />
                <p>No transactions yet</p>
              </div>
            ) : (
              transactions.slice(0, 5).map((tx) => (
                <div key={tx.id} className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      tx.type === "credit" || tx.type === "prize"
                        ? "bg-green-500/10"
                        : "bg-red-500/10"
                    }`}
                  >
                    {tx.type === "credit" || tx.type === "prize" ? (
                      <CheckCircle className="w-4 h-4 text-green-500" />
                    ) : (
                      <ArrowRight className="w-4 h-4 text-red-500" />
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{tx.description}</p>
                    <p className="text-xs text-muted-foreground">
                      {new Date(tx.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <p
                    className={`font-bold text-sm shrink-0 ${
                      tx.type === "credit" || tx.type === "prize"
                        ? "text-green-500"
                        : "text-red-500"
                    }`}
                  >
                    {tx.type === "credit" || tx.type === "prize" ? "+" : "-"}
                    {parseFloat(tx.amount).toFixed(4)}
                  </p>
                </div>
              ))
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
