import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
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
      <div key={lottery.id} className="rounded-2xl overflow-hidden transition-all duration-150" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
        <div className="px-5 py-4" style={{ background: 'linear-gradient(135deg, rgba(185,28,28,0.08) 0%, rgba(146,64,14,0.04) 100%)', borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(185,28,28,0.12)', border: '1px solid rgba(185,28,28,0.15)' }}>
                <Trophy className="w-5 h-5 text-red-400" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-sm truncate">{lottery.title}</h3>
                <p className="text-[11px] text-white/30 truncate font-medium">{lottery.description}</p>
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
              <div key={item.label} className="rounded-xl p-3 text-center" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.04)' }}>
                <p className="text-[9px] text-white/25 uppercase tracking-widest font-bold">{item.label}</p>
                <p className="font-black text-sm mt-1" style={{ fontVariantNumeric: 'tabular-nums' }}>{item.value}</p>
                <p className="text-[9px] text-white/20 font-medium">{item.sub}</p>
              </div>
            ))}
          </div>

          {isActive && (
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] text-white/30 font-bold inline-flex items-center gap-1">
                  {lottery.type === "random" ? <><Zap className="w-3 h-3" />Random Draw</> : <><Ticket className="w-3 h-3" />Pick Number</>}
                </span>
                <span className="text-[10px] font-black">{Math.round(fillPercent)}%</span>
              </div>
              <Progress value={fillPercent} className="h-1.5" />
            </div>
          )}

          {isCompleted && lottery.winnerTicket && (
            <div className="flex items-center gap-2 p-3 rounded-xl" style={{ background: 'rgba(16,185,129,0.06)', border: '1px solid rgba(16,185,129,0.12)' }}>
              <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />
              <p className="text-xs text-emerald-400 font-bold">Winner: #{lottery.winnerTicket}</p>
            </div>
          )}

          {isActive && (
            <Link href={`/lottery/${lottery.id}`}>
              <button className="w-full h-11 text-sm font-bold rounded-xl flex items-center justify-center gap-2 text-white active:scale-[0.98] transition-all" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4), inset 0 1px 0 rgba(255,255,255,0.1)' }} data-testid={`button-buy-${lottery.id}`}>
                <Sparkles className="w-4 h-4" />Buy Ticket
              </button>
            </Link>
          )}
          {isCompleted && (
            <Link href={`/lottery/${lottery.id}`}>
              <button className="w-full h-11 text-sm font-bold rounded-xl flex items-center justify-center text-white/60 transition-all active:scale-[0.98]" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>View Results</button>
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 py-6 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-xl md:text-2xl font-black">Lottery</h1>
        <p className="text-sm text-white/30 font-medium">Purchase tickets and win big prizes</p>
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
            <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}><Ticket className="w-10 h-10 mx-auto mb-3 text-white/8" /><p className="font-bold text-white/30 text-sm">No active lotteries</p><p className="text-xs text-white/15 mt-1">Check back later for new draws</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{activeLotteries.map(renderLotteryCard)}</div>
          )}
        </TabsContent>

        <TabsContent value="my-tickets" className="mt-4">
          {myTickets.length === 0 ? (
            <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}><Ticket className="w-10 h-10 mx-auto mb-3 text-white/8" /><p className="font-bold text-white/30 text-sm">No tickets yet</p><p className="text-xs text-white/15 mt-1">Purchase from active lotteries</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {myTickets.map((ticket: any) => (
                <div key={ticket.id} className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.05)' }}>
                  <div className="p-4 flex items-center gap-3">
                    <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-mono font-black text-base ${
                      ticket.status === "winning" ? "text-amber-400" : ticket.status === "losing" ? "text-white/30" : "text-red-400"
                    }`} style={{ background: ticket.status === "winning" ? 'rgba(245,158,11,0.12)' : ticket.status === "losing" ? 'rgba(255,255,255,0.04)' : 'rgba(185,28,28,0.12)', border: `1px solid ${ticket.status === "winning" ? 'rgba(245,158,11,0.15)' : ticket.status === "losing" ? 'rgba(255,255,255,0.06)' : 'rgba(185,28,28,0.15)'}` }}>{ticket.ticketNumber}</div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-[13px] truncate">{ticket.lottery?.title}</p>
                      <p className="text-[10px] text-white/25 font-medium mt-0.5">{new Date(ticket.purchasedAt).toLocaleDateString()}</p>
                    </div>
                    <Badge variant={ticket.status === "winning" ? "default" : ticket.status === "purchased" ? "outline" : "secondary"} className="text-[9px] shrink-0 font-bold">
                      {ticket.status === "winning" ? "Winner!" : ticket.status}
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-4">
          {completedLotteries.length === 0 ? (
            <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}><Trophy className="w-10 h-10 mx-auto mb-3 text-white/8" /><p className="font-bold text-white/30 text-sm">No completed lotteries</p></div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{completedLotteries.map(renderLotteryCard)}</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
