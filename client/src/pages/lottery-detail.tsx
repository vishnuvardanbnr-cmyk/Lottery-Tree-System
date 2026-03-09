import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
import { Trophy, Ticket, Zap, ArrowLeft, Loader2, CheckCircle } from "lucide-react";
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
      if (!/^\d{3}$/.test(customTicketNumber) || parseInt(customTicketNumber) < 100 || parseInt(customTicketNumber) > 999) {
        toast({ title: "Ticket number must be 3 digits (100-999)", variant: "destructive" });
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
      <div className="px-4 py-5 md:p-6 space-y-4 max-w-4xl mx-auto">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-64 w-full rounded-xl" />
      </div>
    );
  }

  if (!lottery) {
    return (
      <div className="px-4 py-5 md:p-6 text-center">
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
    <div className="px-4 py-5 md:p-6 space-y-5 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/lottery">
          <Button variant="ghost" size="icon" className="shrink-0 w-8 h-8" data-testid="button-back">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div className="min-w-0">
          <h1 className="text-lg md:text-2xl font-bold truncate">{lottery.title}</h1>
          <p className="text-muted-foreground text-xs md:text-sm truncate">{lottery.description}</p>
        </div>
      </div>

      {isActive && (
        <Card className="border-primary/20 overflow-hidden lg:hidden">
          <div className="bg-gradient-to-r from-violet-900/30 to-purple-900/20 px-4 py-3 border-b border-violet-500/10">
            <CardTitle className="text-sm">Buy Ticket</CardTitle>
            <p className="text-[11px] text-muted-foreground mt-0.5">
              {lottery.type === "random"
                ? "Random 3-digit number assigned (100-999)"
                : "Choose your 3-digit lucky number (100-999)"}
            </p>
          </div>
          <CardContent className="p-4 space-y-3.5">
            {lottery.type === "custom" && (
              <div className="space-y-2">
                <Label className="text-xs">Your Lucky Number</Label>
                <Input
                  placeholder="100"
                  value={customTicketNumber}
                  onChange={(e) => setCustomTicketNumber(e.target.value.replace(/\D/g, "").slice(0, 3))}
                  className="font-mono text-center text-xl tracking-widest h-12"
                  maxLength={3}
                  data-testid="input-ticket-number"
                />
              </div>
            )}

            <div className="p-3 bg-muted/40 rounded-xl space-y-1.5">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Price</span>
                <span className="font-bold">{ticketPrice.toFixed(2)} {lottery.currency}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Balance</span>
                <span className={`font-bold ${canAfford ? "text-emerald-500" : "text-red-500"}`}>
                  {balance.toFixed(2)} USDT
                </span>
              </div>
            </div>

            {!canAfford && (
              <p className="text-[11px] text-red-500 text-center">Insufficient balance</p>
            )}

            <Button
              onClick={handlePurchase}
              disabled={isPurchasing || !canAfford || (lottery.type === "custom" && customTicketNumber.length !== 6)}
              className="w-full h-10 font-semibold"
              data-testid="button-purchase-ticket"
            >
              {isPurchasing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Ticket className="w-4 h-4 mr-2" />}
              {isPurchasing ? "Purchasing..." : "Buy Ticket"}
            </Button>
          </CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card>
            <CardContent className="p-4 md:p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="bg-muted/40 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Prize Pool</p>
                  <p className="text-xl font-bold text-amber-500 mt-1">{parseFloat(lottery.prizePool).toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">{lottery.currency}</p>
                </div>
                <div className="bg-muted/40 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Price</p>
                  <p className="text-xl font-bold mt-1">{ticketPrice.toFixed(2)}</p>
                  <p className="text-[10px] text-muted-foreground">{lottery.currency}</p>
                </div>
                <div className="bg-muted/40 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Sold</p>
                  <p className="text-xl font-bold mt-1">{lottery.soldTickets}</p>
                  <p className="text-[10px] text-muted-foreground">of {lottery.maxTickets}</p>
                </div>
                <div className="bg-muted/40 rounded-xl p-3 text-center">
                  <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Type</p>
                  <div className="flex items-center justify-center gap-1 mt-1.5">
                    {lottery.type === "random" ? <Zap className="w-4 h-4 text-amber-500" /> : <Ticket className="w-4 h-4 text-blue-500" />}
                    <p className="font-bold text-sm capitalize">{lottery.type}</p>
                  </div>
                </div>
              </div>

              <div className="mt-4">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="text-[11px] text-muted-foreground font-medium">Sales progress</span>
                  <span className="text-[11px] font-semibold">{Math.round(fillPercent)}%</span>
                </div>
                <Progress value={fillPercent} className="h-1.5" />
              </div>

              {lottery.status === "completed" && lottery.winnerTicket && (
                <div className="mt-4 p-3 bg-emerald-500/10 border border-emerald-500/20 rounded-xl">
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-5 h-5 text-amber-500" />
                    <p className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">Draw Complete!</p>
                  </div>
                  <p className="text-sm text-emerald-600 dark:text-emerald-400">
                    Winning Ticket: <span className="font-mono font-bold">{lottery.winnerTicket}</span>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="px-4 py-3 md:px-6 md:py-4">
              <CardTitle className="text-sm font-semibold">Sold Tickets ({tickets.length})</CardTitle>
            </CardHeader>
            <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4">No tickets sold yet. Be the first!</p>
                ) : (
                  tickets.map((ticket) => (
                    <div
                      key={ticket.id}
                      className={`inline-flex items-center px-2 py-1 rounded-lg text-[11px] font-mono font-semibold ${
                        ticket.status === "winning"
                          ? "bg-amber-500/20 text-amber-700 dark:text-amber-300 border border-amber-500/30"
                          : ticket.isBot
                          ? "bg-muted text-muted-foreground"
                          : "bg-primary/10 text-primary"
                      }`}
                    >
                      {ticket.ticketNumber}
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:block">
          {isActive ? (
            <Card className="sticky top-4 border-primary/20">
              <CardHeader className="pb-3">
                <CardTitle className="text-base">Buy Ticket</CardTitle>
                <CardDescription className="text-xs">
                  {lottery.type === "random"
                    ? "A random 3-digit number will be assigned (100-999)"
                    : "Choose your own 3-digit lucky number (100-999)"}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {lottery.type === "custom" && (
                  <div className="space-y-2">
                    <Label className="text-sm">Your Lucky Number</Label>
                    <Input
                      placeholder="100"
                      value={customTicketNumber}
                      onChange={(e) => setCustomTicketNumber(e.target.value.replace(/\D/g, "").slice(0, 3))}
                      className="font-mono text-center text-xl tracking-widest"
                      maxLength={3}
                      data-testid="input-ticket-number-desktop"
                    />
                  </div>
                )}

                <div className="p-3 bg-muted/40 rounded-xl">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Ticket Price</span>
                    <span className="font-bold">{ticketPrice.toFixed(2)} {lottery.currency}</span>
                  </div>
                  <div className="flex justify-between text-sm mt-1">
                    <span className="text-muted-foreground">Your Balance</span>
                    <span className={`font-bold ${canAfford ? "text-emerald-500" : "text-red-500"}`}>
                      {balance.toFixed(4)} USDT
                    </span>
                  </div>
                </div>

                {!canAfford && (
                  <p className="text-xs text-red-500 text-center">Insufficient balance</p>
                )}

                <Button
                  onClick={handlePurchase}
                  disabled={isPurchasing || !canAfford || (lottery.type === "custom" && customTicketNumber.length !== 6)}
                  className="w-full"
                  data-testid="button-purchase-ticket-desktop"
                >
                  {isPurchasing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Ticket className="w-4 h-4 mr-2" />}
                  {isPurchasing ? "Purchasing..." : "Buy Ticket"}
                </Button>
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="p-5 text-center">
                <Badge variant="secondary" className="mb-3">{lottery.status}</Badge>
                <p className="text-sm text-muted-foreground">
                  {lottery.status === "completed"
                    ? "This lottery has ended"
                    : "Not accepting tickets yet"}
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
