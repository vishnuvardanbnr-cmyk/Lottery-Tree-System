import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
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
import { HeadphonesIcon, Plus, MessageSquare, Clock, CheckCircle, Loader2, Send } from "lucide-react";

const STATUS_COLORS: Record<string, string> = {
  open: "text-blue-500",
  in_progress: "text-yellow-500",
  closed: "text-green-500",
};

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
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold">Support</h1>
          <p className="text-muted-foreground">Get help from our support team</p>
        </div>
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
          <DialogTrigger asChild>
            <Button data-testid="button-new-ticket">
              <Plus className="w-4 h-4 mr-2" />
              New Ticket
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Support Ticket</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label>Subject</Label>
                <Input
                  placeholder="Brief description of your issue"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  data-testid="input-ticket-subject"
                />
              </div>
              <div className="space-y-2">
                <Label>Message</Label>
                <Textarea
                  placeholder="Describe your issue in detail..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  rows={5}
                  data-testid="input-ticket-message"
                />
              </div>
              <Button onClick={createTicket} disabled={isSubmitting} className="w-full" data-testid="button-submit-ticket">
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {isSubmitting ? "Submitting..." : "Submit Ticket"}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {selectedTicket ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={() => setSelectedTicket(null)}>
              ← Back to Tickets
            </Button>
          </div>
          <Card>
            <CardHeader className="flex flex-row items-center justify-between gap-2">
              <div>
                <CardTitle className="text-base">{selectedTicket.subject}</CardTitle>
                <CardDescription>
                  Ticket #{selectedTicket.id.slice(0, 8)}
                </CardDescription>
              </div>
              <Badge variant={selectedTicket.status === "closed" ? "secondary" : "outline"}>
                {selectedTicket.status.replace("_", " ")}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {messages.map((msg) => {
                  const isMe = msg.userId === user?.id;
                  const isAdmin = msg.isAdmin;
                  return (
                    <div
                      key={msg.id}
                      className={`flex ${isMe && !isAdmin ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-xs lg:max-w-md p-3 rounded-md text-sm ${
                          isAdmin
                            ? "bg-primary text-primary-foreground"
                            : isMe
                            ? "bg-secondary text-secondary-foreground"
                            : "bg-muted text-foreground"
                        }`}
                      >
                        {isAdmin && (
                          <p className="text-xs opacity-70 mb-1 font-semibold">Support Team</p>
                        )}
                        <p>{msg.message}</p>
                        <p className={`text-xs mt-1 ${isAdmin ? "opacity-70" : "text-muted-foreground"}`}>
                          {new Date(msg.createdAt).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Type your message..."
                    value={newMessage}
                    onChange={(e) => setNewMessage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) sendMessage(); }}
                    data-testid="input-reply-message"
                  />
                  <Button onClick={sendMessage} disabled={isSending} size="icon" data-testid="button-send-message">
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
            <div className="space-y-3">
              {Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-20 w-full" />
              ))}
            </div>
          ) : tickets.length === 0 ? (
            <Card>
              <CardContent className="py-16 text-center">
                <HeadphonesIcon className="w-12 h-12 mx-auto mb-3 opacity-20" />
                <p className="font-medium text-muted-foreground">No support tickets</p>
                <p className="text-sm text-muted-foreground">Create a ticket if you need help</p>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-3">
              {tickets.map((ticket) => (
                <Card
                  key={ticket.id}
                  className="hover-elevate cursor-pointer"
                  onClick={() => setSelectedTicket(ticket)}
                  data-testid={`ticket-${ticket.id}`}
                >
                  <CardContent className="p-4 flex items-center gap-4">
                    <div className="w-9 h-9 rounded-full bg-muted flex items-center justify-center shrink-0">
                      <MessageSquare className="w-4 h-4 text-muted-foreground" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm truncate">{ticket.subject}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(ticket.updatedAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Badge
                      variant={ticket.status === "closed" ? "secondary" : "outline"}
                      className="shrink-0"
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
