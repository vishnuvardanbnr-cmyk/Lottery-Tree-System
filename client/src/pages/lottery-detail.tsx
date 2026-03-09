import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery } from "@tanstack/react-query";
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
      <div className="p-4 rounded-xl bg-muted/40 border border-border/50 space-y-2">
        <div className="flex justify-between text-sm"><span className="text-muted-foreground font-medium">Price</span><span className="font-black text-foreground">{ticketPrice.toFixed(2)} {lottery.currency}</span></div>
        <div className="flex justify-between text-sm"><span className="text-muted-foreground font-medium">Balance</span><span className={`font-black ${canAfford ? "text-emerald-600" : "text-red-600"}`}>{balance.toFixed(4)} USDT</span></div>
      </div>
      {!canAfford && <p className="text-[11px] text-red-500 text-center font-bold">Insufficient balance</p>}
      <button onClick={handlePurchase} disabled={isPurchasing || !canAfford} className="w-full h-11 text-sm font-bold rounded-xl flex items-center justify-center gap-2 text-white active:scale-[0.98] transition-all disabled:opacity-50 shadow-md" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 4px 14px -4px rgba(185,28,28,0.35)' }} data-testid="button-purchase-ticket">
        {isPurchasing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}{isPurchasing ? "Purchasing..." : "Buy Ticket"}
      </button>
    </div>
  );

  return (
    <div className="px-4 py-6 md:p-6 space-y-6 max-w-4xl mx-auto">
      <div className="flex items-center gap-3">
        <Link href="/lottery"><button className="shrink-0 w-9 h-9 rounded-xl bg-muted/50 border border-border flex items-center justify-center text-muted-foreground hover:bg-muted transition-colors" data-testid="button-back"><ArrowLeft className="w-4 h-4" /></button></Link>
        <div className="min-w-0"><h1 className="text-lg md:text-2xl font-black text-foreground truncate">{lottery.title}</h1>{lottery.subtitle && <p className="text-foreground/70 text-xs md:text-sm truncate font-semibold">{lottery.subtitle}</p>}<p className="text-muted-foreground text-xs md:text-sm truncate font-medium">{lottery.description}</p></div>
      </div>

      {isActive && (
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden lg:hidden">
          <div className="px-5 py-4 border-b border-border">
            <h3 className="text-sm font-bold text-foreground">Buy Ticket</h3>
            <p className="text-[11px] text-muted-foreground font-medium">{lottery.type === "random" ? "Random 3-digit number assigned (100-999)" : "Choose your 3-digit lucky number (100-999)"}</p>
          </div>
          <div className="p-5">{purchaseCard}</div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {[
                { label: "Prize Pool", value: parseFloat(lottery.prizePool).toFixed(2), sub: lottery.currency, highlight: true },
                { label: "Price", value: ticketPrice.toFixed(2), sub: lottery.currency },
                { label: "Sold", value: lottery.soldTickets.toString(), sub: `of ${lottery.maxTickets}` },
                { label: "Type", value: lottery.type, sub: lottery.type === "random" ? "auto" : "manual", isType: true },
              ].map((item) => (
                <div key={item.label} className="rounded-xl p-3.5 text-center bg-muted/40 border border-border/50">
                  <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">{item.label}</p>
                  {item.isType ? (
                    <div className="flex items-center justify-center gap-1 mt-1.5">
                      {lottery.type === "random" ? <Zap className="w-4 h-4 text-amber-500" /> : <Ticket className="w-4 h-4 text-blue-500" />}
                      <p className="font-black text-sm capitalize text-foreground">{item.value}</p>
                    </div>
                  ) : (
                    <p className={`text-xl font-black mt-1 ${item.highlight ? "text-amber-600" : "text-foreground"}`}>{item.value}</p>
                  )}
                  <p className="text-[9px] text-muted-foreground font-medium mt-0.5">{item.sub}</p>
                </div>
              ))}
            </div>

            <div className="mt-5">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-muted-foreground font-bold uppercase tracking-wider">Sales progress</span>
                <span className="text-[10px] font-black text-foreground">{Math.round(fillPercent)}%</span>
              </div>
              <Progress value={fillPercent} className="h-1.5" />
            </div>

            {lottery.status === "completed" && lottery.winnerTicket && (
              <div className="mt-5 p-4 rounded-xl bg-emerald-50 border border-emerald-100">
                <div className="flex items-center gap-2 mb-1">
                  <Trophy className="w-5 h-5 text-amber-500" />
                  <p className="font-black text-emerald-700 text-sm">Draw Complete!</p>
                </div>
                <p className="text-sm text-emerald-600">Winning Ticket: <span className="font-mono font-black">{lottery.winnerTicket}</span></p>
              </div>
            )}
          </div>

          <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            <div className="px-5 py-4 border-b border-border"><h3 className="text-sm font-bold text-foreground">Sold Tickets ({tickets.length})</h3></div>
            <div className="px-5 py-4">
              <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto pr-1 scrollbar-hide">
                {tickets.length === 0 ? (
                  <p className="text-muted-foreground text-sm py-4 font-medium">No tickets sold yet. Be the first!</p>
                ) : (
                  tickets.map((ticket) => (
                    <div key={ticket.id} className={`inline-flex items-center px-2.5 py-1 rounded-lg text-[11px] font-mono font-bold ${
                      ticket.status === "winning" ? "bg-amber-50 text-amber-600 border border-amber-200" : ticket.isBot ? "bg-gray-50 text-gray-400 border border-gray-200" : "bg-red-50 text-red-500 border border-red-100"
                    }`}>{ticket.ticketNumber}</div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>

        <div className="hidden lg:block">
          {isActive ? (
            <div className="sticky top-4 bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
              <div className="px-5 py-4 border-b border-border">
                <h3 className="text-base font-bold text-foreground">Buy Ticket</h3>
                <p className="text-xs text-muted-foreground font-medium">{lottery.type === "random" ? "Random 3-digit number (100-999)" : "Choose your 3-digit number (100-999)"}</p>
              </div>
              <div className="p-5">{purchaseCard}</div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5 text-center"><Badge variant="secondary" className="mb-3 font-bold">{lottery.status}</Badge><p className="text-sm text-muted-foreground font-medium">{lottery.status === "completed" ? "This lottery has ended" : "Not accepting tickets"}</p></div>
          )}
        </div>
      </div>
    </div>
  );
}
