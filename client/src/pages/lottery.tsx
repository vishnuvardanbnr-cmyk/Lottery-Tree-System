import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import type { Lottery } from "@shared/schema";
import { Trophy, Ticket, Zap, CheckCircle, Sparkles } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Pagination, paginateItems } from "@/components/pagination";

const ITEMS_PER_PAGE = 6;

export default function LotteryPage() {
  const { data: allLotteries = [], isLoading } = useQuery<Lottery[]>({ queryKey: ["/api/lotteries"] });
  const { data: myTickets = [] } = useQuery<any[]>({ queryKey: ["/api/my-tickets"] });
  const [activePage, setActivePage] = useState(1);
  const [completedPage, setCompletedPage] = useState(1);
  const [ticketsPage, setTicketsPage] = useState(1);

  const activeLotteries = allLotteries.filter((l) => l.status === "active");
  const completedLotteries = allLotteries.filter((l) => l.status === "completed");

  const renderLotteryCard = (lottery: Lottery) => {
    const fillPercent = (lottery.soldTickets / lottery.maxTickets) * 100;
    const isActive = lottery.status === "active";
    const isCompleted = lottery.status === "completed";

    return (
      <div key={lottery.id} className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden hover:shadow-md transition-shadow">
        <div className="px-5 py-4 border-b border-border bg-gradient-to-r from-red-50/80 to-orange-50/40">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center shrink-0">
                <Trophy className="w-5 h-5 text-red-500" />
              </div>
              <div className="min-w-0">
                <h3 className="font-black text-sm text-foreground truncate">{lottery.title}</h3>
                {lottery.subtitle && <p className="text-[11px] text-foreground/70 truncate font-semibold">{lottery.subtitle}</p>}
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
              <div key={item.label} className="rounded-xl p-3 text-center bg-muted/40 border border-border/50">
                <p className="text-[9px] text-muted-foreground uppercase tracking-widest font-bold">{item.label}</p>
                <p className="font-black text-sm text-foreground mt-1" style={{ fontVariantNumeric: 'tabular-nums' }}>{item.value}</p>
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
                <span className="text-[10px] font-black text-foreground">{Math.round(fillPercent)}%</span>
              </div>
              <Progress value={fillPercent} className="h-1.5" />
            </div>
          )}

          {isCompleted && lottery.winnerTicket && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
              <CheckCircle className="w-4 h-4 text-emerald-500 shrink-0" />
              <p className="text-xs text-emerald-700 font-bold">Winner: #{lottery.winnerTicket}</p>
            </div>
          )}

          {isActive && (
            <Link href={`/lottery/${lottery.id}`}>
              <button className="w-full h-11 text-sm font-bold rounded-xl flex items-center justify-center gap-2 text-white active:scale-[0.98] transition-all shadow-md" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 4px 14px -4px rgba(185,28,28,0.35)' }} data-testid={`button-buy-${lottery.id}`}>
                <Sparkles className="w-4 h-4" />Buy Ticket
              </button>
            </Link>
          )}
          {isCompleted && (
            <Link href={`/lottery/${lottery.id}`}>
              <button className="w-full h-11 text-sm font-bold rounded-xl flex items-center justify-center text-muted-foreground border border-border bg-muted/30 hover:bg-muted/60 transition-all active:scale-[0.98]">View Results</button>
            </Link>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="px-4 py-6 md:p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-xl md:text-2xl font-black text-foreground">Lottery</h1>
        <p className="text-sm text-muted-foreground font-medium">Purchase tickets and win big prizes</p>
      </div>

      <Tabs defaultValue="active">
        <TabsList className="w-full md:w-auto h-11 rounded-xl">
          <TabsTrigger value="active" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">Active ({activeLotteries.length})</TabsTrigger>
          <TabsTrigger value="my-tickets" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">My Tickets ({myTickets.length})</TabsTrigger>
          <TabsTrigger value="completed" className="text-xs md:text-sm flex-1 md:flex-initial font-bold rounded-lg">Completed ({completedLotteries.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="mt-4">
          {(() => {
            const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(activeLotteries, ITEMS_PER_PAGE);
            const items = getPageItems(activePage);
            if (isLoading) return <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-64 w-full rounded-2xl" />)}</div>;
            if (activeLotteries.length === 0) return <div className="bg-white rounded-2xl border border-border/60 py-16 text-center shadow-sm"><Ticket className="w-10 h-10 mx-auto mb-3 text-muted-foreground/20" /><p className="font-bold text-muted-foreground text-sm">No active lotteries</p><p className="text-xs text-muted-foreground/60 mt-1">Check back later for new draws</p></div>;
            return (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{items.map(renderLotteryCard)}</div>
                <Pagination currentPage={activePage} totalPages={totalPages} onPageChange={setActivePage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
              </>
            );
          })()}
        </TabsContent>

        <TabsContent value="my-tickets" className="mt-4">
          {(() => {
            const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(myTickets, 8);
            const items = getPageItems(ticketsPage);
            if (myTickets.length === 0) return <div className="bg-white rounded-2xl border border-border/60 py-16 text-center shadow-sm"><Ticket className="w-10 h-10 mx-auto mb-3 text-muted-foreground/20" /><p className="font-bold text-muted-foreground text-sm">No tickets yet</p><p className="text-xs text-muted-foreground/60 mt-1">Purchase from active lotteries</p></div>;
            return (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {items.map((ticket: any) => (
                    <div key={ticket.id} className="bg-white rounded-2xl border border-border/60 shadow-sm hover:shadow-md transition-shadow">
                      <div className="p-4 flex items-center gap-3">
                        <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 font-mono font-black text-base border ${
                          ticket.status === "winning" ? "bg-amber-50 text-amber-600 border-amber-200" : ticket.status === "losing" ? "bg-gray-50 text-gray-400 border-gray-200" : "bg-red-50 text-red-500 border-red-100"
                        }`}>{ticket.ticketNumber}</div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[13px] text-foreground truncate">{ticket.lottery?.title}</p>
                          <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{new Date(ticket.purchasedAt).toLocaleDateString()}</p>
                        </div>
                        <Badge variant={ticket.status === "winning" ? "default" : ticket.status === "purchased" ? "outline" : "secondary"} className="text-[9px] shrink-0 font-bold">
                          {ticket.status === "winning" ? "Winner!" : ticket.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
                <Pagination currentPage={ticketsPage} totalPages={totalPages} onPageChange={setTicketsPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
              </>
            );
          })()}
        </TabsContent>

        <TabsContent value="completed" className="mt-4">
          {(() => {
            const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(completedLotteries, ITEMS_PER_PAGE);
            const items = getPageItems(completedPage);
            if (completedLotteries.length === 0) return <div className="bg-white rounded-2xl border border-border/60 py-16 text-center shadow-sm"><Trophy className="w-10 h-10 mx-auto mb-3 text-muted-foreground/20" /><p className="font-bold text-muted-foreground text-sm">No completed lotteries</p></div>;
            return (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">{items.map(renderLotteryCard)}</div>
                <Pagination currentPage={completedPage} totalPages={totalPages} onPageChange={setCompletedPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
              </>
            );
          })()}
        </TabsContent>
      </Tabs>
    </div>
  );
}
