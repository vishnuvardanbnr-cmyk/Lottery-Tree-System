import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import type { Lottery } from "@shared/schema";
import { Trophy, Ticket, Zap, CheckCircle, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LotteryPage() {
  const { data: allLotteries = [], isLoading } = useQuery<Lottery[]>({ queryKey: ["/api/lotteries"] });
  const { data: myTickets = [] } = useQuery<any[]>({ queryKey: ["/api/my-tickets"] });

  const activeLotteries = allLotteries.filter((l) => l.status === "active");
  const completedLotteries = allLotteries.filter((l) => l.status === "completed");

  const renderLotteryCard = (lottery: Lottery) => {
    const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
    const isActive = lottery.status === "active";
    const isCompleted = lottery.status === "completed";

    return (
      <Card key={lottery.id} className="hover-elevate overflow-hidden border-transparent bg-card/80">
        <CardContent className="p-0">
          <div className="px-5 py-4 border-b border-white/[0.04]" style={{ background: 'linear-gradient(135deg, rgba(127,29,29,0.15) 0%, rgba(146,64,14,0.08) 100%)' }}>
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/15 to-orange-500/10 flex items-center justify-center shrink-0">
                  <Trophy className="w-5 h-5 text-red-400" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm truncate">{lottery.title}</h3>
                  <p className="text-[11px] text-muted-foreground truncate font-medium">{lottery.description}</p>
                </div>
              </div>
              <Badge variant={isActive ? "default" : isCompleted ? "secondary" : "outline"} className="text-[9px] font-bold shrink-0">{lottery.status}</Badge>
            </div>
          </div>

          <div className="p-5 space-y-4">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: "Prize", value: parseFloat(lottery.prizePool).toFixed(2), sub: lottery.currency },
                { label: "Price", value: parseFloat(lottery.ticketPrice).toFixed(2), sub: lottery.currency },
                { label: "Sold", value: `${lottery.soldTickets}/${lottery.maxTickets}`, sub: "tickets" },
              ].map((item) => (
                <div key={item.label} className="bg-white/[0.03] rounded-xl p-3 text-center border border-white/[0.04]">
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">{item.label}</p>
                  <p className="font-extrabold text-sm mt-1">{item.value}</p>
                  <p className="text-[9px] text-muted-foreground font-medium">{item.sub}</p>
                </div>
              ))}
            </div>

            {isActive && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-muted-foreground font-bold inline-flex items-center gap-1">
                    {lottery.type === "random" ? <><Zap className="w-3 h-3" />Random Draw</> : <><Ticket className="w-3 h-3" />Pick Number</>}
                  </span>
                  <span className="text-[10px] font-extrabold">{Math.round(fillPercent)}%</span>
                </div>
                <Progress value={fillPercent} className="h-1.5" />
              </div>
            )}

            {isCompleted && lottery.winnerTicket && (
              <div className="flex items-center gap-2 p-3 rounded-xl border border-emerald-500/15" style={{ background: 'rgba(16, 185, 129, 0.06)' }}>
                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
                <p className="text-xs text-emerald-400 font-bold">Winner: #{lottery.winnerTicket}</p>
              </div>
            )}

            {isActive && (
              <Link href={`/lottery/${lottery.id}`}>
                <Button className="w-full h-11 text-sm font-bold rounded-xl" data-testid={`button-buy-${lottery.id}`}>
                  <Sparkles className="w-4 h-4 mr-2" />Buy Ticket
                </Button>
              </Link>
            )}
            {isCompleted && (
              <Link href={`/lottery/${lottery.id}`}>
                <Button variant="outline" className="w-full h-11 text-sm font-bold rounded-xl border-white/[0.08]">View Results</Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="px-4 py-6 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-xl md:text-2xl font-extrabold">Lottery</h1>
        <p className="text-sm text-muted-foreground font-medium">Purchase tickets and win big prizes</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="w-full md:w-auto h-11 rounded-xl">
          <TabsTrigger value="active" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">Active ({activeLotteries.length})</TabsTrigger>
          <TabsTrigger value="my-tickets" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">My Tickets ({myTickets.length})</TabsTrigger>
          <TabsTrigger value="completed" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">Completed ({completedLotteries.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}</div>
          ) : activeLotteries.length === 0 ? (
            <Card className="border-transparent bg-card/80"><CardContent className="py-16 text-center"><Ticket className="w-10 h-10 mx-auto mb-3 opacity-10" /><p className="font-bold text-muted-foreground text-sm">No active lotteries</p><p className="text-xs text-muted-foreground/70 mt-1">Check back later for new draws</p></CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{activeLotteries.map(renderLotteryCard)}</div>
          )}
        </TabsContent>

        <TabsContent value="my-tickets" className="mt-4">
          {myTickets.length === 0 ? (
            <Card className="border-transparent bg-card/80"><CardContent className="py-16 text-center"><Ticket className="w-10 h-10 mx-auto mb-3 opacity-10" /><p className="font-bold text-muted-foreground text-sm">No tickets yet</p><p className="text-xs text-muted-foreground/70 mt-1">Purchase from active lotteries</p></CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {myTickets.map((ticket: any) => (
                <Card key={ticket.id} className="hover-elevate border-transparent bg-card/80">
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-mono font-extrabold text-base ${
                      ticket.status === "winning" ? "bg-amber-500/15 text-amber-400" : ticket.status === "losing" ? "bg-muted text-muted-foreground" : "bg-red-500/10 text-red-400"
                    }`}>{ticket.ticketNumber}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{ticket.lottery?.title}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">{new Date(ticket.purchasedAt).toLocaleDateString()}</p>
                    </div>
                    <Badge variant={ticket.status === "winning" ? "default" : ticket.status === "purchased" ? "outline" : "secondary"} className="text-[9px] shrink-0 font-bold">
                      {ticket.status === "winning" ? "Winner!" : ticket.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-4">
          {completedLotteries.length === 0 ? (
            <Card className="border-transparent bg-card/80"><CardContent className="py-16 text-center"><Trophy className="w-10 h-10 mx-auto mb-3 opacity-10" /><p className="font-bold text-muted-foreground text-sm">No completed lotteries</p></CardContent></Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{completedLotteries.map(renderLotteryCard)}</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
