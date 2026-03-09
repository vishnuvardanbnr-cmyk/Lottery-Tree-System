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
  "bg-amber-500",
  "bg-orange-500",
  "bg-emerald-500",
  "bg-blue-500",
  "bg-violet-500",
  "bg-pink-500",
  "bg-cyan-500",
  "bg-red-500",
  "bg-indigo-500",
  "bg-teal-500",
];

export default function TeamPage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [expandedLevel, setExpandedLevel] = useState<number | null>(1);

  const { data, isLoading } = useQuery<{
    stats: { level: number; count: number; earnings: string }[];
    tree: { user: UserType; level: number }[];
    directSponsors: UserType[];
  }>({
    queryKey: ["/api/users/referrals"],
  });

  const stats = data?.stats || [];
  const tree = data?.tree || [];
  const directSponsors = data?.directSponsors || [];
  const totalMembers = stats.reduce((sum, s) => sum + s.count, 0);
  const directCount = stats.find(s => s.level === 1)?.count || 0;

  const referralLink = `${window.location.origin}/?ref=${user?.referralCode}`;

  const copyReferralCode = () => {
    if (!user?.referralCode) return;
    navigator.clipboard.writeText(user.referralCode);
    toast({ title: "Referral code copied!" });
  };

  const copyReferralLink = () => {
    navigator.clipboard.writeText(referralLink);
    toast({ title: "Referral link copied!" });
  };

  const shareOnWhatsApp = () => {
    const message = encodeURIComponent(
      `Join LottoChain - the decentralized lottery platform! Use my referral code: ${user?.referralCode}\n\nSign up here: ${referralLink}`
    );
    window.open(`https://wa.me/?text=${message}`, "_blank");
  };

  const getMembersByLevel = (level: number) => {
    return tree.filter(item => item.level === level);
  };

  const levelsWithMembers = stats.filter(s => s.count > 0);

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-950 px-4 pt-5 pb-6 md:px-6 md:pt-6 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden glow-purple">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-violet-500 blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-amber-400 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">My Team</h1>
              <p className="text-white/60 text-sm">Build your referral network</p>
            </div>
            <div className="flex gap-2">
              <div className="bg-white/10 rounded-xl px-3 py-2 backdrop-blur-sm border border-white/10 text-center">
                <span className="text-white font-bold text-lg block leading-none">{totalMembers}</span>
                <span className="text-white/50 text-[10px]">Total</span>
              </div>
              <div className="bg-white/10 rounded-xl px-3 py-2 backdrop-blur-sm border border-white/10 text-center">
                <span className="text-white font-bold text-lg block leading-none">{directCount}</span>
                <span className="text-white/50 text-[10px]">Direct</span>
              </div>
            </div>
          </div>

          <div className="bg-white/10 rounded-xl p-3.5 backdrop-blur-sm border border-white/10">
            <p className="text-white/50 text-xs font-medium mb-1">Your Referral Code</p>
            <div className="flex items-center justify-between gap-3">
              <p className="text-white font-bold font-mono text-xl tracking-widest">
                {user?.referralCode}
              </p>
              <div className="flex gap-2 shrink-0">
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-white/20 text-white border-0 hover:bg-white/30 h-8 px-2.5"
                  onClick={copyReferralCode}
                  data-testid="button-copy-code"
                >
                  <Copy className="w-3.5 h-3.5" />
                </Button>
                <Button
                  size="sm"
                  variant="secondary"
                  className="bg-emerald-500 text-white border-0 hover:bg-emerald-600 h-8 px-3"
                  onClick={shareOnWhatsApp}
                  data-testid="button-whatsapp-share"
                >
                  <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />
                  Share
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        <Tabs defaultValue="direct" className="w-full">
          <TabsList className="grid w-full grid-cols-2 h-10">
            <TabsTrigger value="direct" className="text-xs md:text-sm" data-testid="tab-direct-sponsors">
              <UserPlus className="w-3.5 h-3.5 mr-1.5" />
              Direct Sponsors ({directCount})
            </TabsTrigger>
            <TabsTrigger value="team" className="text-xs md:text-sm" data-testid="tab-team-view">
              <Users className="w-3.5 h-3.5 mr-1.5" />
              Team View ({totalMembers})
            </TabsTrigger>
          </TabsList>

          <TabsContent value="direct" className="mt-4">
            <Card>
              <CardHeader className="px-4 py-3 md:px-6 md:py-4">
                <CardTitle className="text-sm font-semibold">Direct Referrals</CardTitle>
              </CardHeader>
              <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
                {isLoading ? (
                  <div className="space-y-2.5">
                    {Array.from({ length: 3 }).map((_, i) => (
                      <Skeleton key={i} className="h-16 w-full rounded-xl" />
                    ))}
                  </div>
                ) : directSponsors.length === 0 ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <UserPlus className="w-10 h-10 mx-auto mb-3 opacity-15" />
                    <p className="font-medium text-sm">No direct referrals yet</p>
                    <p className="text-xs mt-1 mb-4">Share your referral code to start building your team</p>
                    <Button
                      size="sm"
                      className="bg-emerald-500 hover:bg-emerald-600"
                      onClick={shareOnWhatsApp}
                      data-testid="button-whatsapp-empty"
                    >
                      <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />
                      Share on WhatsApp
                    </Button>
                  </div>
                ) : (
                  <div className="space-y-2.5">
                    {directSponsors.map((member, idx) => (
                      <div
                        key={member.id}
                        className="flex items-center gap-3 p-3 rounded-xl bg-muted/30 border border-border/50"
                        data-testid={`direct-member-${idx}`}
                      >
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-violet-600/30 to-purple-600/30 flex items-center justify-center shrink-0">
                          <span className="text-sm font-bold text-primary">
                            {(member.name || "U")[0].toUpperCase()}
                          </span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm truncate">
                            {member.name || "Anonymous"}
                          </p>
                          <div className="flex items-center gap-2 mt-0.5">
                            <span className="text-[11px] text-muted-foreground font-mono">{member.userId}</span>
                            {member.email && (
                              <span className="text-[11px] text-muted-foreground truncate">{member.email}</span>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-col items-end gap-1 shrink-0">
                          <Badge
                            variant={member.status === "active" ? "default" : "secondary"}
                            className="text-[10px]"
                          >
                            {member.status}
                          </Badge>
                          <span className="text-[10px] text-muted-foreground flex items-center gap-0.5">
                            <Calendar className="w-2.5 h-2.5" />
                            {new Date(member.createdAt).toLocaleDateString()}
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="team" className="mt-4 space-y-3">
            {isLoading ? (
              <div className="space-y-3">
                {Array.from({ length: 3 }).map((_, i) => (
                  <Skeleton key={i} className="h-16 w-full rounded-xl" />
                ))}
              </div>
            ) : levelsWithMembers.length === 0 ? (
              <Card>
                <CardContent className="py-12">
                  <div className="text-center text-muted-foreground">
                    <Users className="w-10 h-10 mx-auto mb-3 opacity-15" />
                    <p className="font-medium text-sm">No team members yet</p>
                    <p className="text-xs mt-1 mb-4">Share your referral code to build your team</p>
                    <Button
                      size="sm"
                      className="bg-emerald-500 hover:bg-emerald-600"
                      onClick={shareOnWhatsApp}
                    >
                      <SiWhatsapp className="w-3.5 h-3.5 mr-1.5" />
                      Share on WhatsApp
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
                  <Card key={level} className={count === 0 ? "opacity-50" : ""}>
                    <button
                      className="w-full text-left"
                      onClick={() => count > 0 && setExpandedLevel(isExpanded ? null : level)}
                      disabled={count === 0}
                      data-testid={`level-toggle-${level}`}
                    >
                      <div className="flex items-center gap-3 p-3.5 md:p-4">
                        <div
                          className={`w-9 h-9 rounded-lg ${LEVEL_COLORS[i]} flex items-center justify-center shrink-0`}
                        >
                          <span className="text-white text-xs font-bold">L{level}</span>
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-semibold text-sm">Level {level}</p>
                          <p className="text-[11px] text-muted-foreground">
                            {count} {count === 1 ? "member" : "members"}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 shrink-0">
                          <Badge variant="outline" className="text-xs font-mono">
                            {count}
                          </Badge>
                          {count > 0 && (
                            isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-muted-foreground" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-muted-foreground" />
                            )
                          )}
                        </div>
                      </div>
                    </button>
                    {isExpanded && count > 0 && (
                      <div className="px-3.5 pb-3.5 md:px-4 md:pb-4 space-y-2 border-t border-border/50 pt-2">
                        {members.map((item, idx) => (
                          <div
                            key={idx}
                            className="flex items-center gap-3 p-2.5 rounded-lg bg-muted/30"
                            data-testid={`team-member-l${level}-${idx}`}
                          >
                            <div className="w-8 h-8 rounded-full bg-gradient-to-br from-violet-600/30 to-purple-600/30 flex items-center justify-center shrink-0">
                              <span className="text-xs font-bold text-primary">
                                {(item.user.name || "U")[0].toUpperCase()}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="font-medium text-sm truncate">
                                {item.user.name || "Anonymous"}
                              </p>
                              <p className="text-[10px] text-muted-foreground font-mono">{item.user.userId}</p>
                            </div>
                            <Badge
                              variant={item.user.status === "active" ? "default" : "secondary"}
                              className="text-[10px] shrink-0"
                            >
                              {item.user.status}
                            </Badge>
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
