import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { Lottery, LotteryTicket } from "@shared/schema";
import { Trophy, Ticket, Zap, ArrowLeft, Loader2, Users, CheckCircle } from "lucide-react";
import { Link } from "wouter";

export default function LotteryDetailPage() {
  const { id } = useParams<{ id: string }>();
  const [, navigate] = useLocation();
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const [customTicketNumber, setCustomTicketNumber] = useState("");
  const [isPurchasing, setIsPurchasing] = useState(false);

  const { data: lottery, isLoading } = useQuery<Lottery>({
    queryKey: ["/api/lotteries", id],
    queryFn: async () => {
      const res = await fetch(`/api/lotteries/${id}`);
      if (!res.ok) throw new Error("Lottery not found");
      return res.json();
    },
  });

  const { data: tickets = [] } = useQuery<(LotteryTicket & { user?: any })[]>({
    queryKey: ["/api/lotteries", id, "tickets"],
    queryFn: async () => {
      const res = await fetch(`/api/lotteries/${id}/tickets`);
      if (!res.ok) return [];
      return res.json();
    },
    refetchInterval: 5000,
  });

  const handlePurchase = async () => {
    if (!user) return;

    if (lottery?.type === "custom" && customTicketNumber) {
      if (!/^\d{6}$/.test(customTicketNumber)) {
        toast({ title: "Ticket number must be exactly 6 digits", variant: "destructive" });
        return;
      }
    }

    setIsPurchasing(true);
    try {
      const res = await apiRequest("POST", `/api/lotteries/${id}/purchase`, {
        ticketNumber: lottery?.type === "custom" ? customTicketNumber : undefined,
      });
      const data = await res.json();

      toast({
        title: "Ticket purchased!",
        description: `Your ticket number is: ${data.ticketNumber}`,
      });

      queryClient.invalidateQueries({ queryKey: ["/api/lotteries", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries", id, "tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/wallet/transactions"] });
      await refreshUser();
      setCustomTicketNumber("");
    } catch (err: any) {
      toast({ title: "Purchase failed", description: err.message, variant: "destructive" });
    } finally {
      setIsPurchasing(false);
    }
  };

  if (isLoading) {
    return (
      <div className="p-6 space-y-4 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  if (!lottery) {
    return (
      <div className="p-6 text-center">
        <p className="text-muted-foreground">Lottery not found</p>
        <Link href="/lottery">
          <Button variant="outline" className="mt-4">Back to Lottery</Button>
        </Link>
      </div>
    );
  }

  const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
  const isActive = lottery.status === "active";
  const balance = parseFloat(user?.walletBalance || "0");
  const ticketPrice = parseFloat(lottery.ticketPrice);
  const canAfford = balance >= ticketPrice;

  return (
    <div className="p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/lottery">
          <Button variant="ghost" size="icon" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="text-2xl font-bold">{lottery.title}</h1>
          <p className="text-muted-foreground text-sm">{lottery.description}</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-5">
          {/* Prize Info */}
          <Card>
            <CardContent className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div>
                  <p className="text-xs text-muted-foreground">Prize Pool</p>
                  <p className="text-2xl font-bold text-yellow-500">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{lottery.currency}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Ticket Price</p>
                  <p className="text-2xl font-bold">{parseFloat(lottery.ticketPrice).toFixed(2)}</p>
                  <p className="text-xs text-muted-foreground">{lottery.currency}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Tickets Sold</p>
                  <p className="text-2xl font-bold">{lottery.soldTickets}</p>
                  <p className="text-xs text-muted-foreground">of {lottery.maxTickets}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Type</p>
                  <div className="flex items-center gap-1 mt-1">
                    {lottery.type === "random" ? (
                      <Zap className="w-4 h-4 text-yellow-500" />
                    ) : (
                      <Ticket className="w-4 h-4 text-blue-500" />
                    )}
                    <p className="font-bold capitalize">{lottery.type}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs text-muted-foreground">Ticket sales progress</span>
                  <span className="text-xs font-medium">{Math.round(fillPercent)}%</span>
                </div>
                <Progress value={fillPercent} className="h-2" />
              </div>

              {lottery.status === "completed" && lottery.winnerTicket && (
                <div className="mt-4 p-3 bg-green-500/10 border border-green-500/20 rounded-md">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-5 h-5 text-yellow-500" />
                    <p className="font-bold text-green-700 dark:text-green-400">Draw Complete!</p>
                  </div>
                  <p className="text-sm text-green-600 dark:text-green-400">
                    Winning Ticket: <span className="font-mono font-bold">{lottery.winnerTicket}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Ticket Board */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Sold Tickets ({tickets.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-2 max-h-48 overflow-y-auto pr-1">
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4">No tickets sold yet. Be the first!</p>
                ) : (
                  tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className={`inline-flex items-center px-2 py-1 rounded text-xs font-mono font-medium ${
                        ticket.status === "winning"
                          ? "bg-yellow-500/20 text-yellow-700 dark:text-yellow-300 border border-yellow-500/30"
                          : ticket.isBot
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                      title={ticket.isBot ? "Bot ticket" : ticket.user?.name || "User"}
                    >
                      {ticket.ticketNumber}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Purchase Panel */}
        <div>
          {isActive ? (
            <Card className="sticky top-4">
              <CardHeader>
                <CardTitle className="text-base">Buy Ticket</CardTitle>
                <CardDescription>
                  {lottery.type === "random"
                    ? "A random 6-digit number will be assigned to you"
                    : "Choose your own 6-digit lucky number"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {lottery.type === "custom" && (
                  <div className="space-y-2">
                    <Label>Your Lucky Number</Label>
                    <Input
                      placeholder="123456"
                      value={customTicketNumber}
                      onChange={(e) => setCustomTicketNumber(e.target.value.replace(/\D/g, "").slice(0, 6))}
                      className="font-mono text-center text-xl tracking-widest"
                      maxLength={6}
                      data-testid="input-ticket-number"
                    />
                    <p className="text-xs text-muted-foreground">Must be exactly 6 digits</p>
                  </div>
                )}

                <div className="p-3 bg-muted/50 rounded-md">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ticket Price</span>
                    <span className="font-bold">{parseFloat(lottery.ticketPrice).toFixed(2)} {lottery.currency}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Your Balance</span>
                    <span className={`font-bold ${canAfford ? "text-green-500" : "text-red-500"}`}>
                      {balance.toFixed(4)} USDT
                    </span>
                  </div>
                </div>

                {!canAfford && (
                  <p className="text-xs text-red-500 text-center">Insufficient balance to purchase</p>
                )}

                <Button
                  onClick={handlePurchase}
                  disabled={
                    isPurchasing ||
                    !canAfford ||
                    (lottery.type === "custom" && customTicketNumber.length !== 6)
                  }
                  className="w-full"
                  data-testid="button-purchase-ticket"
                >
                  {isPurchasing ? (
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  ) : (
                    <Ticket className="w-4 h-4 mr-2" />
                  )}
                  {isPurchasing ? "Purchasing..." : "Buy Ticket"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-5 text-center">
                <Badge variant="secondary" className="mb-3">
                  {lottery.status}
                </Badge>
                <p className="text-sm text-muted-foreground">
                  {lottery.status === "completed"
                    ? "This lottery has ended"
                    : "This lottery is not accepting tickets yet"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
