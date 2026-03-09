import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import type { SupportTicket, SupportMessage } from "@shared/schema";
import { HeadphonesIcon, Plus, MessageSquare, Loader2, Send, ArrowLeft } from "lucide-react";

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

  const statusColors: Record<string, string> = { open: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", in_progress: "bg-amber-500/10 text-amber-400 border-amber-500/20", closed: "bg-muted text-muted-foreground" };

  return (
    <div className="px-4 py-6 md:p-6 space-y-5 max-w-4xl mx-auto">
      {!selectedTicket && (
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-extrabold">Support</h1>
            <p className="text-sm text-muted-foreground font-medium">Get help from our team</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-9 font-bold rounded-xl px-4" data-testid="button-new-ticket"><Plus className="w-4 h-4 mr-1.5" />New Ticket</Button>
            </DialogTrigger>
            <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-lg">
              <DialogHeader><DialogTitle className="font-extrabold">Create Support Ticket</DialogTitle></DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Subject</Label>
                  <Input placeholder="Brief description of your issue" value={subject} onChange={(e) => setSubject(e.target.value)} className="h-11 rounded-xl" data-testid="input-ticket-subject" />
                </div>
                <div className="space-y-2">
                  <Label className="text-[11px] font-bold uppercase tracking-widest text-muted-foreground">Message</Label>
                  <Textarea placeholder="Describe your issue in detail..." value={message} onChange={(e) => setMessage(e.target.value)} rows={4} className="rounded-xl" data-testid="input-ticket-message" />
                </div>
                <Button onClick={createTicket} disabled={isSubmitting} className="w-full h-11 rounded-xl font-bold" data-testid="button-submit-ticket">
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}{isSubmitting ? "Submitting..." : "Submit Ticket"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {selectedTicket ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setSelectedTicket(null)} className="h-8 px-2 rounded-lg font-bold"><ArrowLeft className="w-4 h-4 mr-1" />Back</Button>
            <div className="flex-1 min-w-0"><p className="font-extrabold text-sm truncate">{selectedTicket.subject}</p></div>
            <Badge variant="outline" className={`text-[9px] shrink-0 font-bold border ${statusColors[selectedTicket.status] || ""}`}>{selectedTicket.status.replace("_", " ")}</Badge>
          </div>
          <Card className="border-transparent bg-card/80">
            <CardContent className="p-4 md:p-5">
              <div className="space-y-3 max-h-[55vh] overflow-y-auto pr-1 scrollbar-hide">
                {messages.map((msg) => {
                  const isMe = msg.userId === user?.id;
                  const isAdmin = msg.isAdmin;
                  return (
                    <div key={msg.id} className={`flex ${isMe && !isAdmin ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] md:max-w-md p-3.5 rounded-2xl text-sm ${isAdmin ? "bg-red-500/10 text-foreground border border-red-500/10 rounded-tl-sm" : isMe ? "bg-white/[0.06] text-foreground border border-white/[0.06] rounded-tr-sm" : "bg-muted text-foreground rounded-tl-sm"}`}>
                        {isAdmin && <p className="text-[9px] text-red-400 mb-1 font-bold uppercase tracking-wider">Support Team</p>}
                        <p className="leading-relaxed">{msg.message}</p>
                        <p className={`text-[9px] mt-2 text-muted-foreground font-medium`}>{new Date(msg.createdAt).toLocaleString()}</p>
                      </div>
                    </div>
                  );
                })}
              </div>
              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2 mt-4 pt-3 border-t border-white/[0.04]">
                  <Input placeholder="Type your message..." value={newMessage} onChange={(e) => setNewMessage(e.target.value)} onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) sendMessage(); }} className="h-11 rounded-xl" data-testid="input-reply-message" />
                  <Button onClick={sendMessage} disabled={isSending} size="icon" className="shrink-0 h-11 w-11 rounded-xl" data-testid="button-send-message">
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <div>
          {isLoading ? (
            <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-18 w-full rounded-xl" />)}</div>
          ) : tickets.length === 0 ? (
            <Card className="border-transparent bg-card/80"><CardContent className="py-16 text-center"><HeadphonesIcon className="w-10 h-10 mx-auto mb-3 opacity-10" /><p className="font-bold text-sm text-muted-foreground">No support tickets</p><p className="text-xs text-muted-foreground/70 mt-1">Create a ticket if you need help</p></CardContent></Card>
          ) : (
            <div className="space-y-2">
              {tickets.map((ticket) => (
                <Card key={ticket.id} className="hover-elevate cursor-pointer border-transparent bg-card/80" onClick={() => setSelectedTicket(ticket)} data-testid={`ticket-${ticket.id}`}>
                  <CardContent className="p-4 flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-white/[0.03] border border-white/[0.04] flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-bold text-sm truncate">{ticket.subject}</p>
                      <p className="text-[10px] text-muted-foreground font-medium">{new Date(ticket.updatedAt).toLocaleDateString()}</p>
                    </div>
                    <Badge variant="outline" className={`text-[9px] shrink-0 font-bold border ${statusColors[ticket.status] || ""}`}>{ticket.status.replace("_", " ")}</Badge>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
