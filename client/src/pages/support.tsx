import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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

  const { data: tickets = [], isLoading } = useQuery<SupportTicket[]>({
    queryKey: ["/api/support"],
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery<(SupportMessage & { user: any })[]>({
    queryKey: ["/api/support", selectedTicket?.id, "messages"],
    queryFn: async () => {
      if (!selectedTicket?.id) return [];
      const res = await fetch(`/api/support/${selectedTicket.id}/messages`, {
        headers: { "x-user-id": localStorage.getItem("lc_user_id") || "" },
      });
      return res.json();
    },
    enabled: !!selectedTicket?.id,
    refetchInterval: selectedTicket ? 5000 : false,
  });

  const createTicket = async () => {
    if (!subject.trim() || !message.trim()) {
      toast({ title: "Subject and message are required", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      await apiRequest("POST", "/api/support", { subject, message });
      queryClient.invalidateQueries({ queryKey: ["/api/support"] });
      toast({ title: "Support ticket created!" });
      setSubject("");
      setMessage("");
      setIsOpen(false);
    } catch (err: any) {
      toast({ title: "Failed to create ticket", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const sendMessage = async () => {
    if (!newMessage.trim() || !selectedTicket) return;
    setIsSending(true);
    try {
      await apiRequest("POST", `/api/support/${selectedTicket.id}/messages`, { message: newMessage });
      setNewMessage("");
      refetchMessages();
    } catch (err: any) {
      toast({ title: "Failed to send message", description: err.message, variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="px-4 py-5 md:p-6 space-y-5 max-w-4xl mx-auto">
      {!selectedTicket && (
        <div className="flex items-center justify-between gap-3">
          <div>
            <h1 className="text-xl md:text-2xl font-bold">Support</h1>
            <p className="text-sm text-muted-foreground">Get help from our team</p>
          </div>
          <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogTrigger asChild>
              <Button size="sm" className="h-9" data-testid="button-new-ticket">
                <Plus className="w-4 h-4 mr-1.5" />
                New Ticket
              </Button>
            </DialogTrigger>
            <DialogContent className="mx-4 max-w-[calc(100vw-2rem)] sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>Create Support Ticket</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-sm">Subject</Label>
                  <Input
                    placeholder="Brief description of your issue"
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    className="h-10"
                    data-testid="input-ticket-subject"
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-sm">Message</Label>
                  <Textarea
                    placeholder="Describe your issue in detail..."
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    rows={4}
                    data-testid="input-ticket-message"
                  />
                </div>
                <Button onClick={createTicket} disabled={isSubmitting} className="w-full h-10" data-testid="button-submit-ticket">
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  {isSubmitting ? "Submitting..." : "Submit Ticket"}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      )}

      {selectedTicket ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSelectedTicket(null)}
              className="h-8 px-2"
            >
              <ArrowLeft className="w-4 h-4 mr-1" />
              Back
            </Button>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm truncate">{selectedTicket.subject}</p>
            </div>
            <Badge
              variant={selectedTicket.status === "closed" ? "secondary" : "outline"}
              className="text-[10px] shrink-0"
            >
              {selectedTicket.status.replace("_", " ")}
            </Badge>
          </div>

          <Card>
            <CardContent className="p-3.5 md:p-5">
              <div className="space-y-3 max-h-[50vh] overflow-y-auto pr-1 scrollbar-hide">
                {messages.map((msg) => {
                  const isMe = msg.userId === user?.id;
                  const isAdmin = msg.isAdmin;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe && !isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[85%] md:max-w-md p-3 rounded-2xl text-sm ${
                          isAdmin
                            ? "bg-primary text-primary-foreground rounded-tl-sm"
                            : isMe
                            ? "bg-secondary text-secondary-foreground rounded-tr-sm"
                            : "bg-muted text-foreground rounded-tl-sm"
                        }`}
                      >
                        {isAdmin && (
                          <p className="text-[10px] opacity-70 mb-1 font-semibold">Support Team</p>
                        )}
                        <p className="leading-relaxed">{msg.message}</p>
                        <p className={`text-[10px] mt-1.5 ${isAdmin ? "opacity-60" : "text-muted-foreground"}`}>
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2 mt-4 pt-3 border-t border-border">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) sendMessage(); }}
                    className="h-10"
                    data-testid="input-reply-message"
                  />
                  <Button
                    onClick={sendMessage}
                    disabled={isSending}
                    size="icon"
                    className="shrink-0 h-10 w-10"
                    data-testid="button-send-message"
                  >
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
            <div className="space-y-2.5">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full rounded-xl" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <HeadphonesIcon className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-sm text-muted-foreground">No support tickets</p>
                <p className="text-xs text-muted-foreground mt-1">Create a ticket if you need help</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              {tickets.map((ticket) => (
                <Card
                  key={ticket.id}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedTicket(ticket)}
                  data-testid={`ticket-${ticket.id}`}
                >
                  <CardContent className="p-3.5 flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-muted flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">{ticket.subject}</p>
                      <p className="text-[11px] text-muted-foreground">
                        {new Date(ticket.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={ticket.status === "closed" ? "secondary" : "outline"}
                      className="text-[10px] shrink-0"
                    >
                      {ticket.status.replace("_", " ")}
                    </Badge>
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
