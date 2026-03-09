import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import type { Lottery } from "@shared/schema";
import {
  Trophy,
  Ticket,
  Zap,
  CheckCircle,
} from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function LotteryPage() {
  const { data: allLotteries = [], isLoading } = useQuery<Lottery[]>({
    queryKey: ["/api/lotteries"],
  });

  const { data: myTickets = [] } = useQuery<any[]>({
    queryKey: ["/api/my-tickets"],
  });

  const activeLotteries = allLotteries.filter((l) => l.status === "active");
  const completedLotteries = allLotteries.filter((l) => l.status === "completed");

  const renderLotteryCard = (lottery: Lottery) => {
    const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
    const isActive = lottery.status === "active";
    const isCompleted = lottery.status === "completed";

    return (
      <Card key={lottery.id} className="hover-elevate overflow-hidden">
        <CardContent className="p-0">
          <div className="bg-gradient-to-r from-violet-900/30 to-purple-900/20 px-4 py-3 border-b border-violet-500/10">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-600/30 to-purple-600/30 flex items-center justify-center shrink-0">
                  <Trophy className="w-4.5 h-4.5 text-primary" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-sm truncate">{lottery.title}</h3>
                  <p className="text-[11px] text-muted-foreground truncate">{lottery.description}</p>
                </div>
              </div>
              <div className="flex flex-col items-end gap-1 shrink-0">
                <Badge
                  variant={isActive ? "default" : isCompleted ? "secondary" : "outline"}
                  className="text-[10px]"
                >
                  {lottery.status}
                </Badge>
              </div>
            </div>
          </div>

          <div className="p-4 space-y-3.5">
            <div className="grid grid-cols-3 gap-2">
              <div className="bg-muted/40 rounded-xl p-2.5 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Prize</p>
                <p className="font-bold text-sm mt-0.5">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">{lottery.currency}</p>
              </div>
              <div className="bg-muted/40 rounded-xl p-2.5 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Price</p>
                <p className="font-bold text-sm mt-0.5">{parseFloat(lottery.ticketPrice).toFixed(2)}</p>
                <p className="text-[10px] text-muted-foreground">{lottery.currency}</p>
              </div>
              <div className="bg-muted/40 rounded-xl p-2.5 text-center">
                <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Sold</p>
                <p className="font-bold text-sm mt-0.5">{lottery.soldTickets}/{lottery.maxTickets}</p>
                <p className="text-[10px] text-muted-foreground">tickets</p>
              </div>
            </div>

            {isActive && (
              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-muted-foreground font-medium">
                    {lottery.type === "random" ? (
                      <span className="inline-flex items-center gap-1"><Zap className="w-3 h-3" />Random Draw</span>
                    ) : (
                      <span className="inline-flex items-center gap-1"><Ticket className="w-3 h-3" />Pick Number</span>
                    )}
                  </span>
                  <span className="text-[11px] font-semibold">{Math.round(fillPercent)}%</span>
                </div>
                <Progress value={fillPercent} className="h-1.5" />
              </div>
            )}

            {isCompleted && lottery.winnerTicket && (
              <div className="flex items-center gap-2 p-2.5 bg-emerald-500/10 rounded-xl">
                <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
                <p className="text-xs text-emerald-700 dark:text-emerald-400 font-medium">
                  Winner: #{lottery.winnerTicket}
                </p>
              </div>
            )}

            {isActive && (
              <Link href={`/lottery/${lottery.id}`}>
                <Button className="w-full h-10 text-sm font-semibold" data-testid={`button-buy-${lottery.id}`}>
                  <Ticket className="w-4 h-4 mr-2" />
                  Buy Ticket
                </Button>
              </Link>
            )}

            {isCompleted && (
              <Link href={`/lottery/${lottery.id}`}>
                <Button variant="outline" className="w-full h-10 text-sm">
                  View Results
                </Button>
              </Link>
            )}
          </div>
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="px-4 py-5 md:p-6 space-y-5 max-w-6xl mx-auto">
      <div>
        <h1 className="text-xl md:text-2xl font-bold">Lottery</h1>
        <p className="text-sm text-muted-foreground">Purchase tickets and win big prizes</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="w-full md:w-auto h-10">
          <TabsTrigger value="active" className="text-xs md:text-sm flex-1 md:flex-initial">
            Active ({activeLotteries.length})
          </TabsTrigger>
          <TabsTrigger value="my-tickets" className="text-xs md:text-sm flex-1 md:flex-initial">
            My Tickets ({myTickets.length})
          </TabsTrigger>
          <TabsTrigger value="completed" className="text-xs md:text-sm flex-1 md:flex-initial">
            Completed ({completedLotteries.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-56 w-full rounded-xl" />
              ))}
            </div>
          ) : activeLotteries.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Ticket className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-muted-foreground text-sm">No active lotteries</p>
                <p className="text-xs text-muted-foreground mt-1">Check back later for new draws</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeLotteries.map(renderLotteryCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="my-tickets" className="mt-4">
          {myTickets.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Ticket className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-muted-foreground text-sm">No tickets yet</p>
                <p className="text-xs text-muted-foreground mt-1">Purchase from active lotteries</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {myTickets.map((ticket: any) => (
                <Card key={ticket.id} className="hover-elevate">
                  <CardContent className="p-3.5 flex items-center gap-3">
                    <div
                      className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-mono font-bold text-base ${
                        ticket.status === "winning"
                          ? "bg-amber-500/15 text-amber-600 dark:text-amber-400"
                          : ticket.status === "losing"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {ticket.ticketNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{ticket.lottery?.title}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(ticket.purchasedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={
                        ticket.status === "winning"
                          ? "default"
                          : ticket.status === "purchased"
                          ? "outline"
                          : "secondary"
                      }
                      className="text-[10px] shrink-0"
                    >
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
            <Card>
              <CardContent className="py-16 text-center">
                <Trophy className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-muted-foreground text-sm">No completed lotteries</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {completedLotteries.map(renderLotteryCard)}
            </div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
