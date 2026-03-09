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

  const statusStyles: Record<string, { bg: string; border: string; text: string }> = {
    open: { bg: 'rgba(16,185,129,0.08)', border: 'rgba(16,185,129,0.15)', text: 'text-emerald-400' },
    in_progress: { bg: 'rgba(245,158,11,0.08)', border: 'rgba(245,158,11,0.15)', text: 'text-amber-400' },
    closed: { bg: 'rgba(255,255,255,0.04)', border: 'rgba(255,255,255,0.06)', text: 'text-white/40' },
  };

  return (
    <div className="px-4 py-6 md:p-6 space-y-5 max-w-4xl mx-auto">
      {!selectedTicket && (
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-black">Support</h1>
            <p className="text-sm text-white/30 font-medium">Get help from our team</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <button className="h-9 px-4 rounded-xl font-bold text-xs text-white flex items-center gap-1.5 active:scale-95 transition-all" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 4px 12px -4px rgba(185,28,28,0.4)' }} data-testid="button-new-ticket"><Plus className="w-4 h-4" />New Ticket</button>
            </DialogTrigger>
            <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-lg rounded-3xl" style={{ background: 'linear-gradient(180deg, #1a0d0d 0%, #0d0505 100%)', border: '1px solid rgba(255,255,255,0.06)' }}>
              <DialogHeader><DialogTitle className="font-black text-lg">Create Support Ticket</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-white/30">Subject</Label>
                  <Input placeholder="Brief description of your issue" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 rounded-xl" data-testid="input-ticket-subject" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-white/30">Message</Label>
                  <Textarea placeholder="Describe your issue in detail..." value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="rounded-xl" data-testid="input-ticket-message" />
                </div>
                <button onClick={createTicket} disabled={isSubmitting} className="w-full h-11 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4)' }} data-testid="button-submit-ticket">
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
            <button onClick={() => setSelectedTicket(null)} className="h-8 px-3 rounded-lg font-bold text-xs text-white/60 flex items-center gap-1 transition-colors hover:text-white" style={{ background: 'rgba(255,255,255,0.04)' }} data-testid="button-back-tickets"><ArrowLeft className="w-4 h-4" />Back</button>
            <div className="flex-1 min-w-0"><p className="font-black text-sm truncate">{selectedTicket.subject}</p></div>
            {(() => { const s = statusStyles[selectedTicket.status] || statusStyles.closed; return (
              <Badge variant="outline" className={`text-[9px] shrink-0 font-bold ${s.text}`} style={{ background: s.bg, borderColor: s.border }}>{selectedTicket.status.replace("_", " ")}</Badge>
            ); })()}
          </div>
          <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
            <div className="p-4 md:p-5">
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1 scrollbar-hide">
                {messages.map((msg) => {
                  const isMe = msg.userId === user?.id;
                  const isAdmin = msg.isAdmin;
                  return (
                    <div key={msg.id} className={`flex ${isMe && !isAdmin ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] md:max-w-md p-3.5 rounded-2xl text-sm`} style={isAdmin ? { background: 'rgba(185,28,28,0.08)', border: '1px solid rgba(185,28,28,0.12)', borderTopLeftRadius: '4px' } : isMe ? { background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)', borderTopRightRadius: '4px' } : { background: 'rgba(255,255,255,0.03)', borderTopLeftRadius: '4px' }}>
                        {isAdmin && <p className="text-[9px] text-red-400 mb-1 font-bold uppercase tracking-wider">Support Team</p>}
                        <p className="leading-relaxed">{msg.message}</p>
                        <p className="text-[9px] mt-2 text-white/20 font-medium">{new Date(msg.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2 mt-4 pt-3" style={{ borderTop: '1px solid rgba(255,255,255,0.04)' }}>
                  <Input placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) sendMessage(); }} className="h-11 rounded-xl" data-testid="input-reply-message" />
                  <button onClick={sendMessage} disabled={isSending} className="shrink-0 h-11 w-11 rounded-xl flex items-center justify-center text-white transition-all active:scale-95 disabled:opacity-50" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }} data-testid="button-send-message">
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
            <div className="rounded-2xl py-16 text-center" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <HeadphonesIcon className="w-10 h-10 mx-auto mb-3 text-white/8" />
              <p className="font-bold text-sm text-white/30">No support tickets</p>
              <p className="text-xs text-white/15 mt-1">Create a ticket if you need help</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tickets.map((ticket) => {
                const s = statusStyles[ticket.status] || statusStyles.closed;
                return (
                  <button key={ticket.id} className="w-full rounded-2xl transition-all duration-150 active:scale-[0.99] text-left" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }} onClick={() => setSelectedTicket(ticket)} data-testid={`ticket-${ticket.id}`}>
                    <div className="p-4 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
                        <MessageSquare className="w-4 h-4 text-white/25" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-bold text-[13px] truncate">{ticket.subject}</p>
                        <p className="text-[10px] text-white/20 font-medium mt-0.5">{new Date(ticket.updatedAt).toLocaleDateString()}</p>
                      </div>
                      <Badge variant="outline" className={`text-[9px] shrink-0 font-bold ${s.text}`} style={{ background: s.bg, borderColor: s.border }}>{ticket.status.replace("_", " ")}</Badge>
                      <ChevronRight className="w-4 h-4 text-white/10 shrink-0" />
                    </div>
                  </button>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
