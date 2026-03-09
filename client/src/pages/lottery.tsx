import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import type { Lottery } from "@shared/schema";
import {
  Trophy,
  Clock,
  Users,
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
  const draftLotteries = allLotteries.filter((l) => l.status === "draft");

  const renderLotteryCard = (lottery: Lottery) => {
    const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
    const isActive = lottery.status === "active";
    const isCompleted = lottery.status === "completed";

    return (
      <Card key={lottery.id} className="hover-elevate">
        <CardContent className="p-5">
          <div className="flex items-start justify-between gap-2 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-md bg-primary/10 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-primary" />
              </div>
              <div>
                <h3 className="font-bold text-sm">{lottery.title}</h3>
                <p className="text-xs text-muted-foreground">{lottery.description}</p>
              </div>
            </div>
            <div className="flex flex-col items-end gap-1 shrink-0">
              <Badge
                variant={
                  isActive ? "default" : isCompleted ? "secondary" : "outline"
                }
              >
                {lottery.status}
              </Badge>
              <Badge variant="outline" className="text-xs capitalize">
                {lottery.type === "random" ? (
                  <><Zap className="w-3 h-3 mr-1" />Random</>
                ) : (
                  <><Ticket className="w-3 h-3 mr-1" />Custom</>
                )}
              </Badge>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            <div className="bg-muted/50 rounded-md p-2">
              <p className="text-xs text-muted-foreground">Prize Pool</p>
              <p className="font-bold text-sm">{parseFloat(lottery.prizePool).toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">{lottery.currency}</p>
            </div>
            <div className="bg-muted/50 rounded-md p-2">
              <p className="text-xs text-muted-foreground">Ticket Price</p>
              <p className="font-bold text-sm">{parseFloat(lottery.ticketPrice).toFixed(2)}</p>
              <p className="text-xs text-muted-foreground">{lottery.currency}</p>
            </div>
            <div className="bg-muted/50 rounded-md p-2">
              <p className="text-xs text-muted-foreground">Tickets</p>
              <p className="font-bold text-sm">{lottery.soldTickets}/{lottery.maxTickets}</p>
              <p className="text-xs text-muted-foreground">sold</p>
            </div>
          </div>

          {isActive && (
            <div className="mb-4">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs text-muted-foreground">Fill rate</span>
                <span className="text-xs font-medium">{Math.round(fillPercent)}%</span>
              </div>
              <Progress value={fillPercent} className="h-1.5" />
            </div>
          )}

          {isCompleted && lottery.winnerTicket && (
            <div className="flex items-center gap-2 p-2 bg-green-500/10 rounded-md mb-4">
              <CheckCircle className="w-4 h-4 text-green-500 shrink-0" />
              <p className="text-xs text-green-700 dark:text-green-400">
                Winner: Ticket #{lottery.winnerTicket}
              </p>
            </div>
          )}

          {isActive && (
            <Link href={`/lottery/${lottery.id}`}>
              <Button className="w-full" size="sm" data-testid={`button-buy-${lottery.id}`}>
                <Ticket className="w-4 h-4 mr-2" />
                Buy Ticket
              </Button>
            </Link>
          )}

          {isCompleted && (
            <Link href={`/lottery/${lottery.id}`}>
              <Button variant="outline" className="w-full" size="sm">
                View Results
              </Button>
            </Link>
          )}
        </CardContent>
      </Card>
    );
  };

  return (
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Lottery</h1>
        <p className="text-muted-foreground">Purchase tickets and win big prizes</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList>
          <TabsTrigger value="active">
            Active ({activeLotteries.length})
          </TabsTrigger>
          <TabsTrigger value="my-tickets">
            My Tickets ({myTickets.length})
          </TabsTrigger>
          <TabsTrigger value="completed">
            Completed ({completedLotteries.length})
          </TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-6">
          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-56 w-full" />
              ))}
            </div>
          ) : activeLotteries.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Ticket className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium text-muted-foreground">No active lotteries</p>
                <p className="text-sm text-muted-foreground">Check back later for new draws</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {activeLotteries.map(renderLotteryCard)}
            </div>
          )}
        </TabsContent>

        <TabsContent value="my-tickets" className="mt-6">
          {myTickets.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Ticket className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium text-muted-foreground">No tickets yet</p>
                <p className="text-sm text-muted-foreground">Purchase tickets from active lotteries</p>
              </CardContent>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myTickets.map((ticket: any) => (
                <Card key={ticket.id} className="hover-elevate">
                  <CardContent className="p-4 flex items-center gap-4">
                    <div
                      className={`w-14 h-14 rounded-md flex items-center justify-center shrink-0 font-mono font-bold text-lg ${
                        ticket.status === "winning"
                          ? "bg-yellow-500/20 text-yellow-600 dark:text-yellow-400"
                          : ticket.status === "losing"
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {ticket.ticketNumber}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{ticket.lottery?.title}</p>
                      <p className="text-xs text-muted-foreground">
                        Purchased {new Date(ticket.purchasedAt).toLocaleDateString()}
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
                    >
                      {ticket.status === "winning" ? "Winner!" : ticket.status}
                    </Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-6">
          {completedLotteries.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <Trophy className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium text-muted-foreground">No completed lotteries</p>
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
