import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Pagination, paginateItems } from "@/components/pagination";
import type { SupportTicket, SupportMessage } from "@shared/schema";
import { HeadphonesIcon, Plus, MessageSquare, Loader2, Send, ArrowLeft, ChevronRight } from "lucide-react";

export default function SupportPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState<SupportTicket | null>(null);
  const [newMessage, setNewMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [ticketPage, setTicketPage] = useState(1);

  const { data: tickets = [], isLoading } = useQuery<SupportTicket[]>({ queryKey: ["/api/support"] });
  const { data: messages = [], refetch: refetchMessages } = useQuery<(SupportMessage & { user: any })[]>({
    queryKey: ["/api/support", selectedTicket?.id, "messages"],
    queryFn: async () => { if (!selectedTicket?.id) return []; const res = await fetch(`/api/support/${selectedTicket.id}/messages`, { headers: { "x-user-id": localStorage.getItem("lc_user_id") || "" } }); return res.json(); },
    enabled: !!selectedTicket?.id,
    refetchInterval: selectedTicket ? 5000 : false,
  });

  const createTicket = async () => {
    if (!subject.trim() || !message.trim()) { toast({ title: "Subject and message are required", variant: "destructive" }); return; }
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/support", { subject, message });
      queryClient.invalidateQueries({ queryKey: ["/api/support"] });
      toast({ title: "Support ticket created!" });
      setSubject(""); setMessage(""); setIsOpen(false);
    } catch (err: any) { toast({ title: "Failed to create ticket", description: err.message, variant: "destructive" }); }
    finally { setIsSubmitting(false); }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedTicket) return;
    setIsSending(true);
    try { await apiRequest("POST", `/api/support/${selectedTicket.id}/messages`, { message: newMessage }); setNewMessage(""); refetchMessages(); }
    catch (err: any) { toast({ title: "Failed to send message", description: err.message, variant: "destructive" }); }
    finally { setIsSending(false); }
  };

  const statusStyles: Record<string, string> = {
    open: "bg-emerald-50 text-emerald-700 border-emerald-200",
    in_progress: "bg-amber-50 text-amber-700 border-amber-200",
    closed: "bg-gray-100 text-gray-500 border-gray-200",
  };

  return (
    <div className="px-4 py-6 md:p-6 space-y-5 max-w-4xl mx-auto">
      {!selectedTicket && (
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-black text-foreground">Support</h1>
            <p className="text-sm text-muted-foreground font-medium">Get help from our team</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <button className="h-9 px-4 rounded-xl font-bold text-xs text-white flex items-center gap-1.5 active:scale-95 transition-all shadow-md" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }} data-testid="button-new-ticket"><Plus className="w-4 h-4" />New Ticket</button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg rounded-3xl bg-white border-border/60 shadow-2xl">
              <DialogHeader><DialogTitle className="font-black text-lg text-foreground">Create Support Ticket</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Subject</Label>
                  <Input placeholder="Brief description of your issue" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 rounded-xl" data-testid="input-ticket-subject" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Message</Label>
                  <Textarea placeholder="Describe your issue in detail..." value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="rounded-xl" data-testid="input-ticket-message" />
                </div>
                <button onClick={createTicket} disabled={isSubmitting} className="w-full h-11 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50 shadow-md" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }} data-testid="button-submit-ticket">
                  {isSubmitting ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{isSubmitting ? "Submitting..." : "Submit Ticket"}
                </button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {selectedTicket ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <button onClick={() => setSelectedTicket(null)} className="h-8 px-3 rounded-lg font-bold text-xs text-muted-foreground bg-muted/50 border border-border flex items-center gap-1 transition-colors hover:bg-muted" data-testid="button-back-tickets"><ArrowLeft className="w-4 h-4" />Back</button>
            <div className="flex-1 min-w-0"><p className="font-black text-sm text-foreground truncate">{selectedTicket.subject}</p></div>
            <Badge variant="outline" className={`text-[9px] shrink-0 font-bold border ${statusStyles[selectedTicket.status] || statusStyles.closed}`}>{selectedTicket.status.replace("_", " ")}</Badge>
          </div>
          <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
            <div className="p-4 md:p-5">
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1 scrollbar-hide">
                {messages.map((msg) => {
                  const isMe = msg.userId === user?.id;
                  const isAdmin = msg.isAdmin;
                  return (
                    <div key={msg.id} className={`flex ${isMe && !isAdmin ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] md:max-w-md p-3.5 rounded-2xl text-sm ${isAdmin ? "bg-red-50 border border-red-100 rounded-tl-sm" : isMe ? "bg-blue-50 border border-blue-100 rounded-tr-sm" : "bg-muted border border-border rounded-tl-sm"}`}>
                        {isAdmin && <p className="text-[9px] text-red-600 mb-1 font-bold uppercase tracking-wider">Support Team</p>}
                        <p className="leading-relaxed text-foreground">{msg.message}</p>
                        <p className="text-[9px] mt-2 text-muted-foreground font-medium">{new Date(msg.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                  <Input placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) sendMessage(); }} className="h-11 rounded-xl" data-testid="input-reply-message" />
                  <button onClick={sendMessage} disabled={isSending} className="shrink-0 h-11 w-11 rounded-xl flex items-center justify-center text-white transition-all active:scale-95 disabled:opacity-50 shadow-md" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }} data-testid="button-send-message">
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div>
          {isLoading ? (
            <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-18 w-full rounded-xl" />)}</div>
          ) : tickets.length === 0 ? (
            <div className="bg-white rounded-2xl border border-border/60 py-16 text-center shadow-sm">
              <HeadphonesIcon className="w-10 h-10 mx-auto mb-3 text-muted-foreground/20" />
              <p className="font-bold text-sm text-muted-foreground">No support tickets</p>
              <p className="text-xs text-muted-foreground/60 mt-1">Create a ticket if you need help</p>
            </div>
          ) : (() => {
            const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(tickets, 8);
            const items = getPageItems(ticketPage);
            return (
              <>
                <div className="space-y-2">
                  {items.map((ticket) => (
                    <button key={ticket.id} className="w-full bg-white rounded-2xl border border-border/60 shadow-sm hover:shadow-md transition-all duration-150 active:scale-[0.99] text-left" onClick={() => setSelectedTicket(ticket)} data-testid={`ticket-${ticket.id}`}>
                      <div className="p-4 flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-muted/50 border border-border flex items-center justify-center shrink-0">
                          <MessageSquare className="w-4 h-4 text-muted-foreground" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[13px] text-foreground truncate">{ticket.subject}</p>
                          <p className="text-[10px] text-muted-foreground font-medium mt-0.5">{new Date(ticket.updatedAt).toLocaleDateString()}</p>
                        </div>
                        <Badge variant="outline" className={`text-[9px] shrink-0 font-bold border ${statusStyles[ticket.status] || statusStyles.closed}`}>{ticket.status.replace("_", " ")}</Badge>
                        <ChevronRight className="w-4 h-4 text-muted-foreground/30 shrink-0" />
                      </div>
                    </button>
                  ))}
                </div>
                <Pagination currentPage={ticketPage} totalPages={totalPages} onPageChange={setTicketPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
