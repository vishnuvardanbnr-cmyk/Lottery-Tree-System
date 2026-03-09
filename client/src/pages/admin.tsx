import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Pagination, paginateItems } from "@/components/pagination";
import type { User, Lottery, SupportTicket } from "@shared/schema";
import {
  Shield,
  Users,
  Ticket,
  HeadphonesIcon,
  Settings,
  Plus,
  Trash2,
  Edit,
  Play,
  Trophy,
  Bot,
  Mail,
  Search,
  Loader2,
  MoreHorizontal,
  Eye,
  Star,
  Ban,
  DollarSign,
  UserCheck,
  ChevronRight,
  Send,
  Percent,
  Save,
  ArrowUpRight,
  LogIn,
  Wallet,
} from "lucide-react";
import { useLocation } from "wouter";

export default function AdminPage() {
  const { user } = useAuth();
  const [, navigate] = useLocation();

  if (!user?.isAdmin) {
    return (
      <div className="flex items-center justify-center h-full p-6">
        <div className="text-center">
          <Shield className="w-16 h-16 mx-auto mb-4 opacity-20" />
          <p className="text-xl font-bold">Access Denied</p>
          <p className="text-muted-foreground">You don't have admin privileges</p>
          <Button variant="outline" className="mt-4" onClick={() => navigate("/dashboard")}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="px-4 py-5 md:p-6 space-y-5 max-w-7xl mx-auto">
      <div className="flex items-center gap-3">
        <div className="w-8 h-8 rounded-xl bg-primary/10 flex items-center justify-center">
          <Shield className="w-4 h-4 text-primary" />
        </div>
        <div>
          <h1 className="text-xl md:text-2xl font-bold">Admin Panel</h1>
          <p className="text-xs md:text-sm text-muted-foreground">Manage the platform</p>
        </div>
      </div>

      <AdminStats />

      <Tabs defaultValue="lotteries">
        <div className="overflow-x-auto scrollbar-hide -mx-4 px-4 md:mx-0 md:px-0">
          <TabsList className="w-max md:w-auto h-10 gap-0.5">
            <TabsTrigger value="lotteries" className="text-xs md:text-sm px-3">
              <Ticket className="w-3.5 h-3.5 mr-1.5" />
              Lotteries
            </TabsTrigger>
            <TabsTrigger value="users" className="text-xs md:text-sm px-3">
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Users
            </TabsTrigger>
            <TabsTrigger value="support" className="text-xs md:text-sm px-3">
              <HeadphonesIcon className="w-3.5 h-3.5 mr-1.5" />
              Support
            </TabsTrigger>
            <TabsTrigger value="commissions" className="text-xs md:text-sm px-3">
              <Percent className="w-3.5 h-3.5 mr-1.5" />
              Commissions
            </TabsTrigger>
            <TabsTrigger value="wallet-settings" className="text-xs md:text-sm px-3">
              <Wallet className="w-3.5 h-3.5 mr-1.5" />
              Wallet
            </TabsTrigger>
            <TabsTrigger value="smtp" className="text-xs md:text-sm px-3">
              <Mail className="w-3.5 h-3.5 mr-1.5" />
              SMTP
            </TabsTrigger>
          </TabsList>
        </div>

        <TabsContent value="lotteries" className="mt-4 md:mt-6">
          <AdminLotteries adminId={user.id} />
        </TabsContent>
        <TabsContent value="users" className="mt-4 md:mt-6">
          <AdminUsers />
        </TabsContent>
        <TabsContent value="support" className="mt-4 md:mt-6">
          <AdminSupport adminId={user.id} />
        </TabsContent>
        <TabsContent value="commissions" className="mt-4 md:mt-6">
          <AdminCommissions />
        </TabsContent>
        <TabsContent value="wallet-settings" className="mt-4 md:mt-6">
          <AdminWalletSettings />
        </TabsContent>
        <TabsContent value="smtp" className="mt-4 md:mt-6">
          <AdminSmtp />
        </TabsContent>
      </Tabs>
    </div>
  );
}

function AdminStats() {
  const { data: stats, isLoading } = useQuery<{
    totalUsers: number;
    activeUsers: number;
    totalLotteries: number;
    activeLotteries: number;
    totalTicketsSold: number;
    totalPrizePool: string;
  }>({
    queryKey: ["/api/admin/stats"],
  });

  const items = [
    { label: "Total Users", value: stats?.totalUsers, icon: Users, color: "text-blue-500", bg: "bg-blue-500/10" },
    { label: "Active Users", value: stats?.activeUsers, icon: UserCheck, color: "text-emerald-500", bg: "bg-emerald-500/10" },
    { label: "Total Lotteries", value: stats?.totalLotteries, icon: Ticket, color: "text-red-500", bg: "bg-red-500/10" },
    { label: "Active Lotteries", value: stats?.activeLotteries, icon: Play, color: "text-amber-500", bg: "bg-amber-500/10" },
    { label: "Tickets Sold", value: stats?.totalTicketsSold, icon: DollarSign, color: "text-orange-500", bg: "bg-orange-500/10" },
    { label: "Prize Pool", value: stats?.totalPrizePool ? `${parseFloat(stats.totalPrizePool).toFixed(2)} USDT` : "0 USDT", icon: Trophy, color: "text-red-500", bg: "bg-red-500/10" },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
      {items.map((item) => (
        <Card key={item.label}>
          <CardContent className="p-3">
            <div className={`w-6 h-6 md:w-7 md:h-7 rounded-lg ${item.bg} flex items-center justify-center mb-2`}>
              <item.icon className={`w-3 h-3 md:w-3.5 md:h-3.5 ${item.color}`} />
            </div>
            {isLoading ? (
              <Skeleton className="h-5 w-14" />
            ) : (
              <p className="text-base md:text-lg font-bold leading-none">{item.value ?? 0}</p>
            )}
            <p className="text-[10px] md:text-xs text-muted-foreground mt-0.5">{item.label}</p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function AdminLotteries({ adminId }: { adminId: string }) {
  const { toast } = useToast();
  const [isCreating, setIsCreating] = useState(false);
  const [editingLottery, setEditingLottery] = useState<Lottery | null>(null);
  const [drawingLottery, setDrawingLottery] = useState<Lottery | null>(null);
  const [botLottery, setBotLottery] = useState<Lottery | null>(null);
  const [botCount, setBotCount] = useState(5);
  const [presetWinnerId, setPresetWinnerId] = useState("");
  const [presetWinnerIds, setPresetWinnerIds] = useState<string[]>([]);
  const [lotteryPage, setLotteryPage] = useState(1);
  const [newLottery, setNewLottery] = useState({
    title: "",
    subtitle: "",
    description: "",
    type: "random",
    ticketPrice: "10",
    maxTickets: 100,
    numberOfWinners: 1,
    drawDate: "",
    currency: "USDT",
    prizePool: "0",
    showOnDashboard: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { data: lotteries = [], isLoading } = useQuery<Lottery[]>({
    queryKey: ["/api/admin/lotteries"],
  });

  const createLottery = async () => {
    if (!newLottery.title) {
      toast({ title: "Title is required", variant: "destructive" });
      return;
    }
    setIsSubmitting(true);
    try {
      const payload: any = { ...newLottery, adminId };
      if (payload.drawDate) {
        payload.drawDate = new Date(payload.drawDate).toISOString();
      } else {
        delete payload.drawDate;
      }
      await apiRequest("POST", "/api/admin/lotteries", payload);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries/latest-active"] });
      toast({ title: "Lottery created!" });
      setIsCreating(false);
      setNewLottery({ title: "", subtitle: "", description: "", type: "random", ticketPrice: "10", maxTickets: 100, numberOfWinners: 1, drawDate: "", currency: "USDT", prizePool: "0", showOnDashboard: false });
    } catch (err: any) {
      toast({ title: "Failed to create", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const updateStatus = async (id: string, status: string) => {
    try {
      await apiRequest("PUT", `/api/admin/lotteries/${id}`, { status });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries/latest-active"] });
      toast({ title: `Status updated to ${status}` });
    } catch (err: any) {
      toast({ title: "Failed to update", description: err.message, variant: "destructive" });
    }
  };

  const openDrawDialog = (lottery: Lottery) => {
    const count = lottery.numberOfWinners || 1;
    setPresetWinnerIds(Array(count).fill(""));
    setPresetWinnerId("");
    setDrawingLottery(lottery);
  };

  const drawLottery = async () => {
    if (!drawingLottery) return;
    setIsSubmitting(true);
    try {
      const filteredIds = presetWinnerIds.filter(id => id.trim());
      const res = await apiRequest("POST", `/api/admin/lotteries/${drawingLottery.id}/draw`, {
        presetWinnerIds: filteredIds.length > 0 ? filteredIds : undefined,
      });
      const data = await res.json();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/stats"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries/latest-active"] });
      const winnerCount = data.winners?.length || 1;
      const winnerNames = data.winners?.map((w: any) => w.ticket?.ticketNumber || "N/A").join(", ") || "N/A";
      toast({ title: `Draw complete! ${winnerCount} winner(s): ${winnerNames}` });
      setDrawingLottery(null);
      setPresetWinnerIds([]);
    } catch (err: any) {
      toast({ title: "Draw failed", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const addBots = async () => {
    if (!botLottery) return;
    setIsSubmitting(true);
    try {
      await apiRequest("POST", `/api/admin/lotteries/${botLottery.id}/add-bots`, { count: botCount });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries"] });
      toast({ title: `Added ${botCount} bot tickets` });
      setBotLottery(null);
    } catch (err: any) {
      toast({ title: "Failed to add bots", description: err.message, variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };

  const deleteLottery = async (id: string) => {
    if (!confirm("Are you sure you want to delete this lottery?")) return;
    try {
      await apiRequest("DELETE", `/api/admin/lotteries/${id}`);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
      queryClient.invalidateQueries({ queryKey: ["/api/lotteries"] });
      toast({ title: "Lottery deleted" });
    } catch (err: any) {
      toast({ title: "Failed to delete", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h2 className="text-lg font-semibold">Lottery Management</h2>
        <Dialog open={isCreating} onOpenChange={setIsCreating}>
          <DialogTrigger asChild>
            <Button data-testid="button-create-lottery">
              <Plus className="w-4 h-4 mr-2" />
              Create Lottery
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle>Create New Lottery</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2 space-y-2">
                  <Label>Title *</Label>
                  <Input
                    placeholder="Weekly Jackpot"
                    value={newLottery.title}
                    onChange={(e) => setNewLottery({ ...newLottery, title: e.target.value })}
                    data-testid="input-lottery-title"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Subtitle</Label>
                  <Input
                    placeholder="Win big every week! Random ticket draw..."
                    value={newLottery.subtitle}
                    onChange={(e) => setNewLottery({ ...newLottery, subtitle: e.target.value })}
                    data-testid="input-lottery-subtitle"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Description</Label>
                  <Textarea
                    placeholder="Full lottery description..."
                    value={newLottery.description}
                    onChange={(e) => setNewLottery({ ...newLottery, description: e.target.value })}
                    rows={2}
                  />
                </div>
                <div className="space-y-2">
                  <Label>Type</Label>
                  <Select value={newLottery.type} onValueChange={(v) => setNewLottery({ ...newLottery, type: v })}>
                    <SelectTrigger data-testid="select-lottery-type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="random">Random Ticket</SelectItem>
                      <SelectItem value="custom">Custom Ticket</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Currency</Label>
                  <Select value={newLottery.currency} onValueChange={(v) => setNewLottery({ ...newLottery, currency: v })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="USDT">USDT</SelectItem>
                      <SelectItem value="BTC">BTC</SelectItem>
                      <SelectItem value="ETH">ETH</SelectItem>
                      <SelectItem value="BNB">BNB</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Ticket Price</Label>
                  <Input
                    type="number"
                    value={newLottery.ticketPrice}
                    onChange={(e) => setNewLottery({ ...newLottery, ticketPrice: e.target.value })}
                    min="0.01"
                    step="0.01"
                    data-testid="input-ticket-price"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Max Tickets</Label>
                  <Input
                    type="number"
                    value={newLottery.maxTickets}
                    onChange={(e) => setNewLottery({ ...newLottery, maxTickets: parseInt(e.target.value) || 100 })}
                    min="1"
                    data-testid="input-max-tickets"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Number of Winners</Label>
                  <Input
                    type="number"
                    value={newLottery.numberOfWinners}
                    onChange={(e) => setNewLottery({ ...newLottery, numberOfWinners: parseInt(e.target.value) || 1 })}
                    min="1"
                    data-testid="input-number-of-winners"
                  />
                </div>
                <div className="col-span-2 space-y-2">
                  <Label>Draw Date (Optional)</Label>
                  <Input
                    type="datetime-local"
                    value={newLottery.drawDate}
                    onChange={(e) => setNewLottery({ ...newLottery, drawDate: e.target.value })}
                    data-testid="input-draw-date"
                  />
                </div>
                <div className="col-span-2 flex items-center justify-between rounded-xl border border-border p-3">
                  <div>
                    <p className="text-sm font-semibold">Show on Dashboard</p>
                    <p className="text-xs text-muted-foreground">Feature this lottery in the dashboard hero section</p>
                  </div>
                  <Switch
                    checked={newLottery.showOnDashboard}
                    onCheckedChange={(checked) => setNewLottery({ ...newLottery, showOnDashboard: checked })}
                    data-testid="switch-show-on-dashboard"
                  />
                </div>
              </div>
              <div className="flex gap-2">
                <Button onClick={createLottery} disabled={isSubmitting} className="flex-1" data-testid="button-submit-lottery">
                  {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                  {isSubmitting ? "Creating..." : "Create Lottery"}
                </Button>
                <Button variant="outline" onClick={() => setIsCreating(false)}>Cancel</Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Draw Dialog */}
      <Dialog open={!!drawingLottery} onOpenChange={() => setDrawingLottery(null)}>
        <DialogContent className="max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Draw Winners — {drawingLottery?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {drawingLottery?.numberOfWinners && drawingLottery.numberOfWinners > 1
                ? `This lottery has ${drawingLottery.numberOfWinners} winner slots. You can preset each winner by User ID or leave empty for random selection.`
                : "Draw a winner randomly from all ticket holders, or preset a specific winner by their User ID."}
            </p>
            <div className="space-y-3">
              {presetWinnerIds.map((id, index) => (
                <div key={index} className="space-y-1">
                  <Label className="text-sm">
                    Winner #{index + 1} — User ID (Optional)
                  </Label>
                  <Input
                    placeholder="Leave empty for random"
                    value={id}
                    onChange={(e) => {
                      const updated = [...presetWinnerIds];
                      updated[index] = e.target.value;
                      setPresetWinnerIds(updated);
                    }}
                    data-testid={`input-preset-winner-${index}`}
                  />
                </div>
              ))}
              <p className="text-xs text-muted-foreground">
                If specified, the user must have a ticket in this lottery. Empty slots will be drawn randomly.
              </p>
            </div>
            <div className="flex gap-2">
              <Button onClick={drawLottery} disabled={isSubmitting} className="flex-1" data-testid="button-execute-draw">
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trophy className="w-4 h-4 mr-2" />}
                {isSubmitting ? "Drawing..." : "Execute Draw"}
              </Button>
              <Button variant="outline" onClick={() => setDrawingLottery(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Bot Dialog */}
      <Dialog open={!!botLottery} onOpenChange={() => setBotLottery(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add Bot Tickets — {botLottery?.title}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Fill remaining spots with bot tickets to complete the draw.
            </p>
            <div className="space-y-2">
              <Label>Number of Bot Tickets</Label>
              <Input
                type="number"
                value={botCount}
                onChange={(e) => setBotCount(parseInt(e.target.value) || 1)}
                min={1}
                max={botLottery ? botLottery.maxTickets - botLottery.soldTickets : 100}
                data-testid="input-bot-count"
              />
              {botLottery && (
                <p className="text-xs text-muted-foreground">
                  {botLottery.maxTickets - botLottery.soldTickets} spots remaining
                </p>
              )}
            </div>
            <div className="flex gap-2">
              <Button onClick={addBots} disabled={isSubmitting} className="flex-1" data-testid="button-add-bots">
                {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Bot className="w-4 h-4 mr-2" />}
                {isSubmitting ? "Adding..." : `Add ${botCount} Bot Tickets`}
              </Button>
              <Button variant="outline" onClick={() => setBotLottery(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-24 w-full" />
          ))}
        </div>
      ) : lotteries.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Ticket className="w-10 h-10 mx-auto mb-3 opacity-20" />
            <p className="text-muted-foreground">No lotteries created yet</p>
          </CardContent>
        </Card>
      ) : (() => {
          const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(lotteries, 10);
          const paginatedLotteries = getPageItems(lotteryPage);
          return (
            <>
              <div className="space-y-3">
                {paginatedLotteries.map((lottery) => {
                  const fillPct = (lottery.soldTickets / lottery.maxTickets) * 100;
                  return (
                    <Card key={lottery.id} className="hover-elevate">
                      <CardContent className="p-4">
                        <div className="flex items-start gap-4 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap mb-1">
                              <h3 className="font-semibold">{lottery.title}</h3>
                              <Badge variant={lottery.status === "active" ? "default" : "secondary"}>
                                {lottery.status}
                              </Badge>
                              <Badge variant="outline" className="capitalize">{lottery.type}</Badge>
                              {lottery.showOnDashboard && (
                                <Badge className="bg-amber-100 text-amber-700 border-amber-200 text-[9px]">Featured</Badge>
                              )}
                            </div>
                            {lottery.subtitle && <p className="text-xs text-foreground/70 font-medium mb-1">{lottery.subtitle}</p>}
                            <p className="text-xs text-muted-foreground mb-2">{lottery.description}</p>
                            <div className="flex items-center gap-4 text-xs text-muted-foreground flex-wrap">
                              <span>Price: {parseFloat(lottery.ticketPrice).toFixed(2)} {lottery.currency}</span>
                              <span>Pool: {parseFloat(lottery.prizePool).toFixed(2)} {lottery.currency}</span>
                              <span>Tickets: {lottery.soldTickets}/{lottery.maxTickets}</span>
                            </div>
                            <div className="mt-2">
                              <Progress value={fillPct} className="h-1.5" />
                            </div>
                          </div>

                          <div className="flex flex-wrap gap-2 shrink-0">
                            {lottery.status === "draft" && (
                              <Button
                                size="sm"
                                onClick={() => updateStatus(lottery.id, "active")}
                                data-testid={`button-activate-${lottery.id}`}
                              >
                                <Play className="w-3.5 h-3.5 mr-1" />
                                Activate
                              </Button>
                            )}
                            {lottery.status === "active" && (
                              <>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  onClick={() => setBotLottery(lottery)}
                                  data-testid={`button-bots-${lottery.id}`}
                                >
                                  <Bot className="w-3.5 h-3.5 mr-1" />
                                  Add Bots
                                </Button>
                                <Button
                                  size="sm"
                                  onClick={() => openDrawDialog(lottery)}
                                  data-testid={`button-draw-${lottery.id}`}
                                >
                                  <Trophy className="w-3.5 h-3.5 mr-1" />
                                  Draw
                                </Button>
                                <Button
                                  size="sm"
                                  variant="secondary"
                                  onClick={() => updateStatus(lottery.id, "cancelled")}
                                >
                                  Cancel
                                </Button>
                              </>
                            )}
                            <Button
                              size="sm"
                              variant={lottery.showOnDashboard ? "default" : "outline"}
                              className={lottery.showOnDashboard ? "bg-amber-500 hover:bg-amber-600" : ""}
                              onClick={async () => {
                                try {
                                  await apiRequest("PUT", `/api/admin/lotteries/${lottery.id}`, { showOnDashboard: !lottery.showOnDashboard });
                                  queryClient.invalidateQueries({ queryKey: ["/api/admin/lotteries"] });
                                  queryClient.invalidateQueries({ queryKey: ["/api/lotteries/latest-active"] });
                                  toast({ title: lottery.showOnDashboard ? "Removed from dashboard" : "Featured on dashboard" });
                                } catch (err: any) {
                                  toast({ title: "Failed", description: err.message, variant: "destructive" });
                                }
                              }}
                              data-testid={`button-feature-${lottery.id}`}
                            >
                              <Star className={`w-3.5 h-3.5 ${lottery.showOnDashboard ? "fill-current" : ""}`} />
                            </Button>
                            <Button
                              size="sm"
                              variant="ghost"
                              onClick={() => deleteLottery(lottery.id)}
                              data-testid={`button-delete-${lottery.id}`}
                            >
                              <Trash2 className="w-3.5 h-3.5 text-destructive" />
                            </Button>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
              <Pagination currentPage={lotteryPage} totalPages={totalPages} onPageChange={setLotteryPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
            </>
          );
        })()}
    </div>
  );
}

function AdminUsers() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [debitUser, setDebitUser] = useState<User | null>(null);
  const [creditAmount, setCreditAmount] = useState("");
  const [creditDesc, setCreditDesc] = useState("");
  const [debitAmount, setDebitAmount] = useState("");
  const [debitDesc, setDebitDesc] = useState("");
  const [isCrediting, setIsCrediting] = useState(false);
  const [isDebiting, setIsDebiting] = useState(false);
  const [page, setPage] = useState(1);

  const { data, isLoading } = useQuery<{ users: User[]; total: number }>({
    queryKey: search ? ["/api/admin/users", search] : ["/api/admin/users", page],
    queryFn: async () => {
      const url = search
        ? `/api/admin/users?q=${encodeURIComponent(search)}`
        : `/api/admin/users?page=${page}&limit=20`;
      const res = await fetch(url, {
        headers: { "x-user-id": localStorage.getItem("lc_user_id") || "" },
      });
      return res.json();
    },
  });

  const users = data?.users || [];
  const total = data?.total || 0;

  const updateUserStatus = async (userId: string, status: string) => {
    try {
      await apiRequest("PUT", `/api/admin/users/${userId}`, { status });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "Status updated" });
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const toggleAdmin = async (u: User) => {
    try {
      await apiRequest("PUT", `/api/admin/users/${u.id}`, { isAdmin: !u.isAdmin });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `Admin ${u.isAdmin ? "removed" : "granted"}` });
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const deleteUser = async (userId: string) => {
    if (!confirm("Delete this user? This cannot be undone.")) return;
    try {
      await apiRequest("DELETE", `/api/admin/users/${userId}`);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted" });
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  const creditUser = async () => {
    if (!selectedUser || !creditAmount) return;
    setIsCrediting(true);
    try {
      await apiRequest("POST", `/api/admin/users/${selectedUser.id}/credit`, {
        amount: creditAmount,
        description: creditDesc || "Admin credit",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `Credited ${creditAmount} USDT to ${selectedUser.name}` });
      setSelectedUser(null);
      setCreditAmount("");
      setCreditDesc("");
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsCrediting(false);
    }
  };

  const debitUserBalance = async () => {
    if (!debitUser || !debitAmount) return;
    setIsDebiting(true);
    try {
      await apiRequest("POST", `/api/admin/users/${debitUser.id}/debit`, {
        amount: debitAmount,
        description: debitDesc || "Admin debit",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: `Deducted ${debitAmount} USDT from ${debitUser.name}` });
      setDebitUser(null);
      setDebitAmount("");
      setDebitDesc("");
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    } finally {
      setIsDebiting(false);
    }
  };

  const viewUserAccount = (u: User) => {
    const adminId = localStorage.getItem("lc_user_id");
    if (adminId) {
      localStorage.setItem("lc_admin_original_id", adminId);
    }
    localStorage.setItem("lc_user_id", u.id);
    window.location.href = "/dashboard";
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center gap-3 flex-wrap">
        <h2 className="text-lg font-semibold flex-1">User Management</h2>
        <div className="relative">
          <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-muted-foreground" />
          <Input
            placeholder="Search users..."
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            className="pl-8 w-64"
            data-testid="input-user-search"
          />
        </div>
      </div>

      <p className="text-sm text-muted-foreground">{total} total users</p>

      {/* Credit Dialog */}
      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Credit Balance — {selectedUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="space-y-2">
              <Label>Amount (USDT)</Label>
              <Input
                type="number"
                value={creditAmount}
                onChange={(e) => setCreditAmount(e.target.value)}
                placeholder="10.00"
                min="0.01"
                step="0.01"
                data-testid="input-credit-amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={creditDesc}
                onChange={(e) => setCreditDesc(e.target.value)}
                placeholder="Admin credit"
                data-testid="input-credit-desc"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={creditUser} disabled={isCrediting} className="flex-1" data-testid="button-confirm-credit">
                {isCrediting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <DollarSign className="w-4 h-4 mr-2" />}
                {isCrediting ? "Crediting..." : "Credit Balance"}
              </Button>
              <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Debit Dialog */}
      <Dialog open={!!debitUser} onOpenChange={() => setDebitUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Debit Balance — {debitUser?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted/50 border border-border">
              <p className="text-xs text-muted-foreground">Current Balance</p>
              <p className="text-lg font-black text-foreground">{debitUser ? parseFloat(debitUser.walletBalance).toFixed(2) : "0.00"} USDT</p>
            </div>
            <div className="space-y-2">
              <Label>Amount (USDT)</Label>
              <Input
                type="number"
                value={debitAmount}
                onChange={(e) => setDebitAmount(e.target.value)}
                placeholder="10.00"
                min="0.01"
                step="0.01"
                data-testid="input-debit-amount"
              />
            </div>
            <div className="space-y-2">
              <Label>Description</Label>
              <Input
                value={debitDesc}
                onChange={(e) => setDebitDesc(e.target.value)}
                placeholder="Admin debit"
                data-testid="input-debit-desc"
              />
            </div>
            <div className="flex gap-2">
              <Button onClick={debitUserBalance} disabled={isDebiting} variant="destructive" className="flex-1" data-testid="button-confirm-debit">
                {isDebiting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowUpRight className="w-4 h-4 mr-2" />}
                {isDebiting ? "Deducting..." : "Debit Balance"}
              </Button>
              <Button variant="outline" onClick={() => setDebitUser(null)}>Cancel</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {isLoading ? (
        <div className="space-y-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Skeleton key={i} className="h-16 w-full" />
          ))}
        </div>
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id} className="hover-elevate" data-testid={`user-row-${u.userId}`}>
              <CardContent className="p-3 flex items-center gap-3 flex-wrap">
                <div className="w-9 h-9 rounded-full bg-primary/10 flex items-center justify-center shrink-0 font-bold text-primary text-sm">
                  {u.name ? u.name[0].toUpperCase() : "?"}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-sm">{u.name || "Unnamed"}</p>
                    <span className="font-mono text-xs text-muted-foreground">{u.userId}</span>
                    {u.isAdmin && <Badge variant="default" className="text-xs">Admin</Badge>}
                    {u.isBot && <Badge variant="secondary" className="text-xs">Bot</Badge>}
                  </div>
                  <p className="text-xs text-muted-foreground truncate">{u.email || u.walletAddress || "No contact"}</p>
                </div>
                <div className="flex items-center gap-2 flex-wrap shrink-0">
                  <Badge variant={u.status === "active" ? "default" : "secondary"} className="text-xs">
                    {u.status}
                  </Badge>
                  <span className="text-xs font-medium">{parseFloat(u.walletBalance).toFixed(2)} USDT</span>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setSelectedUser(u)}
                    title="Credit balance"
                    data-testid={`button-credit-${u.userId}`}
                  >
                    <DollarSign className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => setDebitUser(u)}
                    title="Debit balance"
                    data-testid={`button-debit-${u.userId}`}
                  >
                    <ArrowUpRight className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => viewUserAccount(u)}
                    title="View account"
                    data-testid={`button-view-${u.userId}`}
                  >
                    <LogIn className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => toggleAdmin(u)}
                    title={u.isAdmin ? "Remove admin" : "Make admin"}
                  >
                    <Shield className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => updateUserStatus(u.id, u.status === "active" ? "suspended" : "active")}
                    title={u.status === "active" ? "Suspend" : "Activate"}
                  >
                    <Ban className="w-3.5 h-3.5" />
                  </Button>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => deleteUser(u.id)}
                    title="Delete user"
                    data-testid={`button-delete-user-${u.userId}`}
                  >
                    <Trash2 className="w-3.5 h-3.5 text-destructive" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}

          {!search && total > 20 && (
            <Pagination
              currentPage={page}
              totalPages={Math.ceil(total / 20)}
              onPageChange={setPage}
              totalItems={total}
              itemsPerPage={20}
            />
          )}
        </div>
      )}
    </div>
  );
}

function AdminSupport({ adminId }: { adminId: string }) {
  const { toast } = useToast();
  const [selectedTicket, setSelectedTicket] = useState<any | null>(null);
  const [replyMessage, setReplyMessage] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [supportPage, setSupportPage] = useState(1);

  const { data: tickets = [], isLoading } = useQuery<any[]>({
    queryKey: ["/api/admin/support"],
  });

  const { data: messages = [], refetch: refetchMessages } = useQuery<any[]>({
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

  const sendReply = async () => {
    if (!replyMessage.trim() || !selectedTicket) return;
    setIsSending(true);
    try {
      await apiRequest("POST", `/api/admin/support/${selectedTicket.id}/reply`, { message: replyMessage });
      setReplyMessage("");
      refetchMessages();
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support"] });
    } catch (err: any) {
      toast({ title: "Failed to send", description: err.message, variant: "destructive" });
    } finally {
      setIsSending(false);
    }
  };

  const closeTicket = async (id: string) => {
    try {
      await apiRequest("PUT", `/api/admin/support/${id}`, { status: "closed" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/support"] });
      toast({ title: "Ticket closed" });
      if (selectedTicket?.id === id) setSelectedTicket(null);
    } catch (err: any) {
      toast({ title: "Failed", description: err.message, variant: "destructive" });
    }
  };

  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold">Support Management</h2>

      {selectedTicket ? (
        <div className="space-y-4">
          <div className="flex items-center gap-2 flex-wrap">
            <Button variant="ghost" size="sm" onClick={() => setSelectedTicket(null)}>
              ← Back
            </Button>
            <span className="font-semibold">{selectedTicket.subject}</span>
            <Badge variant="outline">{selectedTicket.user?.name}</Badge>
            {selectedTicket.status !== "closed" && (
              <Button variant="outline" size="sm" onClick={() => closeTicket(selectedTicket.id)}>
                Close Ticket
              </Button>
            )}
          </div>

          <Card>
            <CardContent className="p-4 space-y-4">
              <div className="space-y-3 max-h-96 overflow-y-auto pr-1">
                {messages.map((msg: any) => (
                  <div
                    key={msg.id}
                    className={`flex ${msg.isAdmin ? "justify-end" : "justify-start"}`}
                  >
                    <div
                      className={`max-w-sm p-3 rounded-md text-sm ${
                        msg.isAdmin ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                      }`}
                    >
                      {!msg.isAdmin && (
                        <p className="text-xs opacity-70 mb-1 font-semibold">{msg.user?.name || "User"}</p>
                      )}
                      {msg.isAdmin && (
                        <p className="text-xs opacity-70 mb-1 font-semibold">Support Team</p>
                      )}
                      <p>{msg.message}</p>
                      <p className="text-xs opacity-70 mt-1">{new Date(msg.createdAt).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>

              {selectedTicket.status !== "closed" && (
                <div className="flex gap-2">
                  <Input
                    placeholder="Type your reply..."
                    value={replyMessage}
                    onChange={(e) => setReplyMessage(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") sendReply(); }}
                    data-testid="input-admin-reply"
                  />
                  <Button onClick={sendReply} disabled={isSending} size="icon" data-testid="button-send-reply">
                    {isSending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      ) : (
        <>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          ) : tickets.length === 0 ? (
            <Card>
              <CardContent className="py-12 text-center">
                <HeadphonesIcon className="w-10 h-10 mx-auto mb-3 opacity-20" />
                <p className="text-muted-foreground">No support tickets</p>
              </CardContent>
            </Card>
          ) : (() => {
              const { totalPages, totalItems, itemsPerPage, getPageItems } = paginateItems(tickets, 10);
              const paginatedTickets = getPageItems(supportPage);
              return (
                <>
                  <div className="space-y-2">
                    {paginatedTickets.map((ticket: any) => (
                      <Card
                        key={ticket.id}
                        className="hover-elevate cursor-pointer"
                        onClick={() => setSelectedTicket(ticket)}
                      >
                        <CardContent className="p-4 flex items-center gap-3 flex-wrap">
                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <p className="font-medium text-sm">{ticket.subject}</p>
                              <Badge variant="outline" className="text-xs">{ticket.user?.name}</Badge>
                              <span className="text-xs text-muted-foreground font-mono">{ticket.user?.userId}</span>
                            </div>
                            {ticket.lastMessage && (
                              <p className="text-xs text-muted-foreground truncate mt-0.5">{ticket.lastMessage}</p>
                            )}
                          </div>
                          <Badge
                            variant={ticket.status === "closed" ? "secondary" : ticket.status === "in_progress" ? "default" : "outline"}
                            className="shrink-0"
                          >
                            {ticket.status.replace("_", " ")}
                          </Badge>
                          <ChevronRight className="w-4 h-4 text-muted-foreground shrink-0" />
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                  <Pagination currentPage={supportPage} totalPages={totalPages} onPageChange={setSupportPage} totalItems={totalItems} itemsPerPage={itemsPerPage} />
                </>
              );
            })()}
        </>
      )}
    </div>
  );
}

function AdminWalletSettings() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);
  const [adminWalletAddress, setAdminWalletAddress] = useState("");
  const [gasWalletPrivateKey, setGasWalletPrivateKey] = useState("");
  const [withdrawalWalletPrivateKey, setWithdrawalWalletPrivateKey] = useState("");
  const [minDepositAmount, setMinDepositAmount] = useState("1");

  const { data: settings, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/wallet-settings"],
  });

  useEffect(() => {
    if (settings) {
      setAdminWalletAddress(settings.adminWalletAddress || "");
      setGasWalletPrivateKey(settings.gasWalletPrivateKey || "");
      setWithdrawalWalletPrivateKey(settings.withdrawalWalletPrivateKey || "");
      setMinDepositAmount(settings.minDepositAmount || "1");
    }
  }, [settings]);

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("POST", "/api/admin/wallet-settings", {
        adminWalletAddress,
        gasWalletPrivateKey: gasWalletPrivateKey.startsWith("••••") ? gasWalletPrivateKey : gasWalletPrivateKey,
        withdrawalWalletPrivateKey: withdrawalWalletPrivateKey.startsWith("••••") ? withdrawalWalletPrivateKey : withdrawalWalletPrivateKey,
        minDepositAmount,
      });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/wallet-settings"] });
      toast({ title: "Wallet settings saved" });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <div className="space-y-3">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-12 rounded-xl" />)}</div>;

  const currentAdminAddr = settings?.adminWalletAddress || adminWalletAddress;
  const currentGas = settings?.gasWalletPrivateKey || gasWalletPrivateKey;
  const currentWithdrawal = settings?.withdrawalWalletPrivateKey || withdrawalWalletPrivateKey;
  const currentMin = settings?.minDepositAmount || minDepositAmount;

  return (
    <div className="bg-white rounded-2xl border border-border/60 shadow-sm p-5 md:p-6 space-y-5">
      <div>
        <h3 className="font-bold text-lg">Blockchain Wallet Settings</h3>
        <p className="text-sm text-muted-foreground mt-1">Configure BEP20 USDT deposit and withdrawal wallets</p>
      </div>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Admin Wallet Address (Receives Deposits)</Label>
          <Input
            defaultValue={currentAdminAddr}
            onChange={(e) => setAdminWalletAddress(e.target.value)}
            placeholder="0x..."
            className="font-mono text-sm h-11 rounded-xl"
            data-testid="input-admin-wallet"
          />
          <p className="text-[10px] text-muted-foreground">All user deposits are auto-transferred to this address</p>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Gas Wallet Private Key</Label>
          <Input
            defaultValue={currentGas}
            onChange={(e) => setGasWalletPrivateKey(e.target.value)}
            placeholder="Private key for gas fees..."
            type="password"
            className="font-mono text-sm h-11 rounded-xl"
            data-testid="input-gas-wallet-key"
          />
          <p className="text-[10px] text-muted-foreground">Wallet that pays BNB gas fees for transferring deposits to admin wallet</p>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Withdrawal Wallet Private Key</Label>
          <Input
            defaultValue={currentWithdrawal}
            onChange={(e) => setWithdrawalWalletPrivateKey(e.target.value)}
            placeholder="Private key for withdrawals..."
            type="password"
            className="font-mono text-sm h-11 rounded-xl"
            data-testid="input-withdrawal-wallet-key"
          />
          <p className="text-[10px] text-muted-foreground">Wallet that sends USDT for user withdrawal requests</p>
        </div>
        <div className="space-y-2">
          <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Minimum Deposit Amount (USDT)</Label>
          <Input
            defaultValue={currentMin}
            onChange={(e) => setMinDepositAmount(e.target.value)}
            type="number"
            min="0.01"
            step="0.01"
            className="font-mono text-sm h-11 rounded-xl w-48"
            data-testid="input-min-deposit"
          />
        </div>
      </div>
      <Button
        onClick={handleSave}
        disabled={isSaving}
        className="h-11 rounded-xl gap-2"
        data-testid="button-save-wallet-settings"
      >
        {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
        Save Wallet Settings
      </Button>
    </div>
  );
}

function AdminSmtp() {
  const { toast } = useToast();
  const [isSaving, setIsSaving] = useState(false);

  const { data: settings, isLoading } = useQuery<any>({
    queryKey: ["/api/admin/smtp"],
  });

  const [form, setForm] = useState({
    host: settings?.host || "",
    port: settings?.port || 587,
    username: settings?.username || "",
    password: settings?.password || "",
    fromEmail: settings?.fromEmail || "",
    fromName: settings?.fromName || "Digital Lottery",
    secure: settings?.secure || false,
    enabled: settings?.enabled !== false,
  });

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("POST", "/api/admin/smtp", form);
      queryClient.invalidateQueries({ queryKey: ["/api/admin/smtp"] });
      toast({ title: "SMTP settings saved!" });
    } catch (err: any) {
      toast({ title: "Failed to save", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) return <Skeleton className="h-64 w-full" />;

  return (
    <div className="space-y-4 max-w-xl">
      <div>
        <h2 className="text-lg font-semibold">SMTP Configuration</h2>
        <p className="text-sm text-muted-foreground">
          Configure email settings for OTP delivery. If not configured, OTP defaults to{" "}
          <span className="font-mono">000000</span>.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="flex items-center justify-between">
            <Label>Email Enabled</Label>
            <Switch
              checked={form.enabled}
              onCheckedChange={(v) => setForm({ ...form, enabled: v })}
              data-testid="switch-smtp-enabled"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-2">
              <Label>SMTP Host</Label>
              <Input
                placeholder="smtp.gmail.com"
                value={form.host}
                onChange={(e) => setForm({ ...form, host: e.target.value })}
                data-testid="input-smtp-host"
              />
            </div>
            <div className="space-y-2">
              <Label>Port</Label>
              <Input
                type="number"
                value={form.port}
                onChange={(e) => setForm({ ...form, port: parseInt(e.target.value) || 587 })}
                data-testid="input-smtp-port"
              />
            </div>
            <div className="space-y-2">
              <Label>Username</Label>
              <Input
                placeholder="your@email.com"
                value={form.username}
                onChange={(e) => setForm({ ...form, username: e.target.value })}
                data-testid="input-smtp-username"
              />
            </div>
            <div className="space-y-2">
              <Label>Password</Label>
              <Input
                type="password"
                placeholder="••••••••"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                data-testid="input-smtp-password"
              />
            </div>
            <div className="space-y-2">
              <Label>From Email</Label>
              <Input
                placeholder="noreply@digitallottery.com"
                value={form.fromEmail}
                onChange={(e) => setForm({ ...form, fromEmail: e.target.value })}
                data-testid="input-smtp-from-email"
              />
            </div>
            <div className="space-y-2">
              <Label>From Name</Label>
              <Input
                value={form.fromName}
                onChange={(e) => setForm({ ...form, fromName: e.target.value })}
                data-testid="input-smtp-from-name"
              />
            </div>
          </div>

          <div className="flex items-center justify-between">
            <Label>Use SSL/TLS</Label>
            <Switch
              checked={form.secure}
              onCheckedChange={(v) => setForm({ ...form, secure: v })}
              data-testid="switch-smtp-secure"
            />
          </div>

          <Button onClick={handleSave} disabled={isSaving} data-testid="button-save-smtp">
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isSaving ? "Saving..." : "Save SMTP Settings"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}

function AdminCommissions() {
  const { toast } = useToast();
  const [levels, setLevels] = useState<{ level: number; percentage: string }[]>(
    Array.from({ length: 10 }, (_, i) => ({ level: i + 1, percentage: "0" }))
  );
  const [isSaving, setIsSaving] = useState(false);
  const [initialized, setInitialized] = useState(false);

  const { data: commissions, isLoading } = useQuery<{ level: number; percentage: string }[]>({
    queryKey: ["/api/admin/level-commissions"],
    queryFn: async () => {
      const res = await fetch("/api/admin/level-commissions", {
        headers: { "x-user-id": localStorage.getItem("lc_user_id") || "" },
      });
      return res.json();
    },
    refetchOnWindowFocus: false,
  });

  if (commissions && commissions.length > 0 && !initialized) {
    setInitialized(true);
    setLevels(
      Array.from({ length: 10 }, (_, i) => {
        const found = commissions.find((c) => c.level === i + 1);
        return { level: i + 1, percentage: found?.percentage || "0" };
      })
    );
  }

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await apiRequest("PUT", "/api/admin/level-commissions", { commissions: levels });
      toast({ title: "Commission rates saved" });
      queryClient.invalidateQueries({ queryKey: ["/api/admin/level-commissions"] });
    } catch (err: any) {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const totalPercentage = levels.reduce((sum, l) => sum + parseFloat(l.percentage || "0"), 0);

  if (isLoading) {
    return <div className="space-y-3">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-12 w-full" />)}</div>;
  }

  return (
    <div className="space-y-4">
      <div>
        <h2 className="text-lg font-semibold">Level Commissions</h2>
        <p className="text-sm text-muted-foreground">
          Set the commission percentage for each referral level (L1-L10). When a ticket is purchased,
          these percentages of the ticket price are distributed to the buyer's upline chain.
        </p>
      </div>

      <Card>
        <CardContent className="p-5 space-y-4">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {levels.map((l, idx) => (
              <div key={l.level} className="space-y-1.5">
                <Label className="text-xs font-medium">Level {l.level}</Label>
                <div className="relative">
                  <Input
                    type="number"
                    min="0"
                    max="100"
                    step="0.01"
                    value={l.percentage}
                    onChange={(e) => {
                      const updated = [...levels];
                      updated[idx] = { ...l, percentage: e.target.value };
                      setLevels(updated);
                    }}
                    className="pr-8 text-sm"
                    data-testid={`input-commission-l${l.level}`}
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">%</span>
                </div>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between pt-2 border-t">
            <div className="text-sm">
              <span className="text-muted-foreground">Total Commission: </span>
              <span className={`font-semibold ${totalPercentage > 100 ? "text-red-500" : ""}`} data-testid="text-total-commission">
                {totalPercentage.toFixed(2)}%
              </span>
              {totalPercentage > 100 && (
                <span className="text-xs text-red-500 ml-2">Exceeds 100%</span>
              )}
            </div>
            <Button onClick={handleSave} disabled={isSaving || totalPercentage > 100} data-testid="button-save-commissions">
              {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {isSaving ? "Saving..." : "Save Commissions"}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
