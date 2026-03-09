import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/lib/auth";
import { Users, Copy, UserPlus, ChevronDown, ChevronUp, Calendar } from "lucide-react";
import { SiWhatsapp } from "react-icons/si";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import type { User as UserType } from "@shared/schema";

const LEVEL_COLORS = [
  "from-amber-500 to-amber-600",
  "from-orange-500 to-orange-600",
  "from-red-500 to-red-600",
  "from-rose-500 to-rose-600",
  "from-emerald-500 to-emerald-600",
  "from-blue-500 to-blue-600",
  "from-cyan-500 to-cyan-600",
  "from-amber-600 to-amber-700",
  "from-pink-500 to-pink-600",
  "from-teal-500 to-teal-600",
];

export default function TeamPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [expandedLevel, setExpandedLevel] = useState<number | null>(1);

  const { data, isLoading } = useQuery<{
    stats: { level: number; count: number; earnings: string }[];
    tree: { user: UserType; level: number }[];
    directSponsors: UserType[];
  }>({ queryKey: ["/api/users/referrals"] });

  const stats = data?.stats || [];
  const tree = data?.tree || [];
  const directSponsors = data?.directSponsors || [];
  const totalMembers = stats.reduce((sum, s) => sum + s.count, 0);
  const directCount = stats.find(s => s.level === 1)?.count || 0;
  const referralLink = `${window.location.origin}/?ref=${user?.referralCode}`;

  const copyReferralCode = () => { navigator.clipboard.writeText(user?.referralCode || ""); toast({ title: "Referral code copied!" }); };
  const shareOnWhatsApp = () => {
    const message = encodeURIComponent(`Join LottoChain - the decentralized lottery platform! Use my referral code: ${user?.referralCode}\n\nSign up here: ${referralLink}`);
    window.open(`https://wa.me/?text=${message}`, "_blank");
  };
  const getMembersByLevel = (level: number) => tree.filter(item => item.level === level);
  const levelsWithMembers = stats.filter(s => s.count > 0);

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="hero-gradient px-5 pt-6 pb-7 md:px-8 md:pt-8 md:pb-10 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0">
          <div className="absolute -top-20 -right-20 w-48 h-48 rounded-full bg-orange-500/15 blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-56 h-56 rounded-full bg-red-400/10 blur-[60px]" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h1 className="text-2xl md:text-3xl font-extrabold text-white">My Team</h1>
              <p className="text-white/40 text-sm font-medium mt-0.5">Build your referral network</p>
            </div>
            <div className="flex gap-2">
              <div className="rounded-xl px-3.5 py-2.5 border border-white/[0.08] text-center" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <span className="text-white font-extrabold text-lg block leading-none">{totalMembers}</span>
                <span className="text-white/35 text-[9px] font-bold uppercase tracking-wider">Total</span>
              </div>
              <div className="rounded-xl px-3.5 py-2.5 border border-white/[0.08] text-center" style={{ background: 'rgba(255,255,255,0.06)' }}>
                <span className="text-white font-extrabold text-lg block leading-none">{directCount}</span>
                <span className="text-white/35 text-[9px] font-bold uppercase tracking-wider">Direct</span>
              </div>
            </div>
          </div>
          <div className="rounded-2xl p-4 border border-white/[0.08]" style={{ background: 'rgba(255,255,255,0.06)' }}>
            <p className="text-white/35 text-[10px] font-bold uppercase tracking-widest mb-1.5">Your Referral Code</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-white font-extrabold font-mono text-xl tracking-[0.2em]">{user?.referralCode}</p>
              <div className="flex gap-2 shrink-0">
                <Button size="sm" className="bg-white/15 text-white border-0 hover:bg-white/25 h-8 px-2.5 rounded-lg" onClick={copyReferralCode} data-testid="button-copy-code">
                  <Copy className="w-3.5 h-3.5" />
                </Button>
                <Button size="sm" className="h-8 px-3 rounded-lg font-bold text-xs" style={{ background: '#25d366' }} onClick={shareOnWhatsApp} data-testid="button-whatsapp-share">
                  <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        <Tabs defaultValue="direct" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-11 rounded-xl">
            <TabsTrigger value="direct" className="text-xs md:text-sm font-bold rounded-lg" data-testid="tab-direct-sponsors">
              <UserPlus className="w-3.5 h-3.5 mr-1.5" />Direct ({directCount})
            </TabsTrigger>
            <TabsTrigger value="team" className="text-xs md:text-sm font-bold rounded-lg" data-testid="tab-team-view">
              <Users className="w-3.5 h-3.5 mr-1.5" />Team ({totalMembers})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="direct" className="mt-4">
            <Card className="border-transparent bg-card/80">
              <CardHeader className="px-5 py-4">
                <CardTitle className="text-sm font-bold">Direct Referrals</CardTitle>
              </CardHeader>
              <CardContent className="px-5 pb-5">
                {isLoading ? (
                  <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
                ) : directSponsors.length === 0 ? (
                  <div className="text-center py-14 text-muted-foreground">
                    <UserPlus className="w-10 h-10 mx-auto mb-3 opacity-10" />
                    <p className="font-bold text-sm">No direct referrals yet</p>
                    <p className="text-xs mt-1 text-muted-foreground/70 mb-4">Share your referral code to start building your team</p>
                    <Button size="sm" className="font-bold" style={{ background: '#25d366' }} onClick={shareOnWhatsApp} data-testid="button-whatsapp-empty">
                      <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />Share on WhatsApp
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {directSponsors.map((member, idx) => (
                      <div key={member.id} className="flex items-center gap-3 p-3.5 rounded-xl bg-white/[0.03] border border-white/[0.04]" data-testid={`direct-member-${idx}`}>
                        <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-red-500/15 to-orange-500/10 flex items-center justify-center shrink-0">
                          <span className="text-sm font-extrabold text-red-400">{(member.name || "U")[0].toUpperCase()}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm truncate">{member.name || "Anonymous"}</p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[10px] text-muted-foreground font-mono font-semibold">{member.userId}</span>
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <Badge variant={member.status === "active" ? "default" : "secondary"} className="text-[9px] font-bold">{member.status}</Badge>
                          <span className="text-[9px] text-muted-foreground flex items-center gap-0.5 font-medium"><Calendar className="w-2.5 h-2.5" />{new Date(member.createdAt).toLocaleDateString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="mt-4 space-y-2.5">
            {isLoading ? (
              <div className="space-y-2.5">{Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-16 w-full rounded-xl" />)}</div>
            ) : levelsWithMembers.length === 0 ? (
              <Card className="border-transparent bg-card/80">
                <CardContent className="py-14">
                  <div className="text-center text-muted-foreground">
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-10" />
                    <p className="font-bold text-sm">No team members yet</p>
                    <p className="text-xs mt-1 text-muted-foreground/70 mb-4">Share your referral code to build your team</p>
                    <Button size="sm" className="font-bold" style={{ background: '#25d366' }} onClick={shareOnWhatsApp}>
                      <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />Share on WhatsApp
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ) : (
              Array.from({ length: 10 }).map((_, i) => {
                const level = i + 1;
                const stat = stats.find(s => s.level === level);
                const count = stat?.count || 0;
                const members = getMembersByLevel(level);
                const isExpanded = expandedLevel === level;
                return (
                  <Card key={level} className={`border-transparent bg-card/80 ${count === 0 ? "opacity-40" : ""}`}>
                    <button className="w-full text-left" onClick={() => count > 0 && setExpandedLevel(isExpanded ? null : level)} disabled={count === 0} data-testid={`level-toggle-${level}`}>
                      <div className="flex items-center gap-3 p-4">
                        <div className={`w-9 h-9 rounded-xl bg-gradient-to-br ${LEVEL_COLORS[i]} flex items-center justify-center shrink-0`}>
                          <span className="text-white text-[11px] font-extrabold">L{level}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-sm">Level {level}</p>
                          <p className="text-[10px] text-muted-foreground font-medium">{count} {count === 1 ? "member" : "members"}</p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="outline" className="text-[10px] font-bold font-mono">{count}</Badge>
                          {count > 0 && (isExpanded ? <ChevronUp className="w-4 h-4 text-muted-foreground" /> : <ChevronDown className="w-4 h-4 text-muted-foreground" />)}
                        </div>
                      </div>
                    </button>
                    {isExpanded && count > 0 && (
                      <div className="px-4 pb-4 space-y-1.5 border-t border-white/[0.04] pt-2.5">
                        {members.map((item, idx) => (
                          <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.02]" data-testid={`team-member-l${level}-${idx}`}>
                            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-red-500/15 to-orange-500/10 flex items-center justify-center shrink-0">
                              <span className="text-xs font-extrabold text-red-400">{(item.user.name || "U")[0].toUpperCase()}</span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-semibold text-sm truncate">{item.user.name || "Anonymous"}</p>
                              <p className="text-[9px] text-muted-foreground font-mono font-semibold">{item.user.userId}</p>
                            </div>
                            <Badge variant={item.user.status === "active" ? "default" : "secondary"} className="text-[9px] shrink-0 font-bold">{item.user.status}</Badge>
                          </div>
                        ))}
                      </div>
                    )}
                  </Card>
                );
              })
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
