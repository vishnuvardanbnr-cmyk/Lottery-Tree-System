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
import { Trophy, Ticket, Zap, ArrowLeft, Loader2, Sparkles } from "lucide-react";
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
    queryFn: async () => { const res = await fetch(`/api/lotteries/${id}`); if (!res.ok) throw new Error("Lottery not found"); return res.json(); },
  });

  const { data: tickets = [] } = useQuery<(LotteryTicket & { user?: any })[]>({
    queryKey: ["/api/lotteries", id, "tickets"],
    queryFn: async () => { const res = await fetch(`/api/lotteries/${id}/tickets`); if (!res.ok) return []; return res.json(); },
    refetchInterval: 5000,
  });

  const handlePurchase = async () => {
    if (!user) return;
    if (lottery?.type === "custom") {
      if (!customTicketNumber || !/^\d{3}$/.test(customTicketNumber) || parseInt(customTicketNumber) < 100 || parseInt(customTicketNumber) > 999) {
        toast({ title: "Enter a valid 3-digit number (100-999)", variant: "destructive" }); return;
      }
    }
    setIsPurchasing(true);
    try {
      const res = await apiRequest("POST", `/api/lotteries/${id}/purchase`, { ticketNumber: lottery?.type === "custom" ? customTicketNumber : undefined });
      const data = await res.json();
      toast({ title: "Ticket purchased!", description: `Your ticket number is: ${data.ticketNumber}` });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries", id] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries", id, "tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/my-tickets"] });
      queryClient.invalidateQueries({ queryKey: ["/api/users/wallet/transactions"] });
      await refreshUser();
      setCustomTicketNumber("");
    } catch (err: any) {
      toast({ title: "Purchase failed", description: err.message, variant: "destructive" });
    } finally { setIsPurchasing(false); }
  };

  if (isLoading) return <div className="px-4 py-6 md:p-6 space-y-4 max-w-4xl mx-auto"><Skeleton className="h-8 w-48" /><Skeleton className="h-64 w-full rounded-2xl" /></div>;
  if (!lottery) return <div className="px-4 py-6 md:p-6 text-center"><p className="text-muted-foreground">Lottery not found</p><Link href="/lottery"><Button variant="outline" className="mt-4">Back</Button></Link></div>;

  const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
  const isActive = lottery.status === "active";
  const balance = parseFloat(user?.walletBalance || "0");
  const ticketPrice = parseFloat(lottery.ticketPrice);
  const canAfford = balance >= ticketPrice;

  const purchaseCard = (
    <div className="space-y-4">
      {lottery.type === "custom" && (
        <div className="space-y-2">
          <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Your Lucky Number</Label>
          <Input placeholder="100" value={customTicketNumber} onChange={(e) => setCustomTicketNumber(e.target.value.replace(/\D/g, "").slice(0, 3))} className="font-mono text-center text-2xl tracking-widest h-14 rounded-xl" maxLength={3} data-testid="input-ticket-number" />
        </div>
      )}
      <div className="p-4 bg-white/[0.03] rounded-xl border border-white/[0.04] space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground font-medium">Price</span><span className="font-extrabold">{ticketPrice.toFixed(2)} {lottery.currency}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground font-medium">Balance</span><span className={`font-extrabold ${canAfford ? "text-emerald-400" : "text-red-400"}`}>{balance.toFixed(4)} USDT</span></div>
      </div>
      {!canAfford && <p className="text-[11px] text-red-400 text-center font-bold">Insufficient balance</p>}
      <Button onClick={handlePurchase} disabled={isPurchasing || !canAfford} className="w-full h-11 font-bold rounded-xl" data-testid="button-purchase-ticket">
        {isPurchasing ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sparkles className="w-4 h-4 mr-2" />}{isPurchasing ? "Purchasing..." : "Buy Ticket"}
      </Button>
    </div>
  );

  return (
    <div className="px-4 py-6 md:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/lottery"><Button variant="ghost" size="icon" className="shrink-0 w-9 h-9 rounded-xl" data-testid="button-back"><ArrowLeft className="w-4 h-4" /></Button></Link>
        <div className="min-w-0"><h1 className="text-lg md:text-2xl font-extrabold truncate">{lottery.title}</h1><p className="text-muted-foreground text-xs md:text-sm truncate font-medium">{lottery.description}</p></div>
      </div>

      {isActive && (
        <Card className="border-transparent bg-card/80 lg:hidden">
          <CardHeader className="px-5 py-4 border-b border-white/[0.04]">
            <CardTitle className="text-sm font-bold">Buy Ticket</CardTitle>
            <CardDescription className="text-[11px] font-medium">{lottery.type === "random" ? "Random 3-digit number assigned (100-999)" : "Choose your 3-digit lucky number (100-999)"}</CardDescription>
          </CardHeader>
          <CardContent className="p-5">{purchaseCard}</CardContent>
        </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <Card className="border-transparent bg-card/80">
            <CardContent className="p-5">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                {[
                  { label: "Prize Pool", value: parseFloat(lottery.prizePool).toFixed(2), sub: lottery.currency, highlight: true },
                  { label: "Price", value: ticketPrice.toFixed(2), sub: lottery.currency },
                  { label: "Sold", value: lottery.soldTickets.toString(), sub: `of ${lottery.maxTickets}` },
                  { label: "Type", value: lottery.type, sub: lottery.type === "random" ? "auto" : "manual", isType: true },
                ].map((item) => (
                  <div key={item.label} className="bg-white/[0.03] rounded-xl p-3.5 text-center border border-white/[0.04]">
                    <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">{item.label}</p>
                    {item.isType ? (
                      <div className="flex items-center justify-center gap-1 mt-1.5">
                        {lottery.type === "random" ? <Zap className="w-4 h-4 text-amber-400" /> : <Ticket className="w-4 h-4 text-blue-400" />}
                        <p className="font-extrabold text-sm capitalize">{item.value}</p>
                      </div>
                    ) : (
                      <p className={`text-xl font-extrabold mt-1 ${item.highlight ? "text-amber-400" : ""}`}>{item.value}</p>
                    )}
                    <p className="text-[9px] text-muted-foreground font-medium mt-0.5">{item.sub}</p>
                  </div>
                ))}
              </div>

              <div className="mt-5">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Sales progress</span>
                  <span className="text-[10px] font-extrabold">{Math.round(fillPercent)}%</span>
                </div>
                <Progress value={fillPercent} className="h-1.5" />
              </div>

              {lottery.status === "completed" && lottery.winnerTicket && (
                <div className="mt-5 p-4 rounded-xl border border-emerald-500/15" style={{ background: 'rgba(16, 185, 129, 0.06)' }}>
                  <div className="flex items-center gap-2 mb-1">
                    <Trophy className="w-5 h-5 text-amber-400" />
                    <p className="font-extrabold text-emerald-400 text-sm">Draw Complete!</p>
                  </div>
                  <p className="text-sm text-emerald-400/80">Winning Ticket: <span className="font-mono font-extrabold">{lottery.winnerTicket}</span></p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-transparent bg-card/80">
            <CardHeader className="px-5 py-4"><CardTitle className="text-sm font-bold">Sold Tickets ({tickets.length})</CardTitle></CardHeader>
            <CardContent className="px-5 pb-5">
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 font-medium">No tickets sold yet. Be the first!</p>
                ) : (
                  tickets.map((ticket) => (
                    <div key={ticket.id} className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold ${
                      ticket.status === "winning" ? "bg-amber-500/15 text-amber-400 border border-amber-500/20" : ticket.isBot ? "bg-white/[0.03] text-muted-foreground" : "bg-red-500/10 text-red-400"
                    }`}>{ticket.ticketNumber}</div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="hidden lg:block">
          {isActive ? (
            <Card className="sticky top-4 border-transparent bg-card/80">
              <CardHeader className="pb-3"><CardTitle className="text-base font-bold">Buy Ticket</CardTitle><CardDescription className="text-xs font-medium">{lottery.type === "random" ? "Random 3-digit number (100-999)" : "Choose your 3-digit number (100-999)"}</CardDescription></CardHeader>
              <CardContent>{purchaseCard}</CardContent>
            </Card>
          ) : (
            <Card className="border-transparent bg-card/80"><CardContent className="p-5 text-center"><Badge variant="secondary" className="mb-3 font-bold">{lottery.status}</Badge><p className="text-sm text-muted-foreground font-medium">{lottery.status === "completed" ? "This lottery has ended" : "Not accepting tickets"}</p></CardContent></Card>
          )}
        </div>
      </div>
    </div>
  );
}
