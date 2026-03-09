import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { Users, Copy, Share2 } from "lucide-react";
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

  const { data, isLoading } = useQuery<{
    stats: { level: number; count: number; earnings: string }[];
    tree: { user: UserType; level: number }[];
  }>({
    queryKey: ["/api/users/referrals"],
  });

  const stats = data?.stats || [];
  const tree = data?.tree || [];
  const totalMembers = stats.reduce((sum, s) => sum + s.count, 0);

  const copyReferralCode = () => {
    if (!user?.referralCode) return;
    navigator.clipboard.writeText(user.referralCode);
    toast({ title: "Referral code copied!" });
  };

  const copyReferralLink = () => {
    const link = `${window.location.origin}/?ref=${user?.referralCode}`;
    navigator.clipboard.writeText(link);
    toast({ title: "Referral link copied!" });
  };

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      <div className="bg-gradient-to-br from-violet-600/90 via-primary to-purple-800 px-4 pt-5 pb-6 md:px-6 md:pt-6 md:pb-8 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -right-10 w-40 h-40 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-0 left-0 w-48 h-48 rounded-full bg-yellow-300 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h1 className="text-xl md:text-2xl font-bold text-white">My Team</h1>
              <p className="text-white/60 text-sm">10-level referral network</p>
            </div>
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-3 py-2 backdrop-blur-sm border border-white/10">
              <Users className="w-4 h-4 text-white/60" />
              <span className="text-white font-bold text-lg">{totalMembers}</span>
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
                  className="bg-white/20 text-white border-0 hover:bg-white/30 h-8 px-2.5"
                  onClick={copyReferralLink}
                  data-testid="button-copy-link"
                >
                  <Share2 className="w-3.5 h-3.5" />
                </Button>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="px-4 md:px-6 space-y-5">
        <Card>
          <CardHeader className="px-4 py-3 md:px-6 md:py-4">
            <CardTitle className="text-sm font-semibold">Network Overview</CardTitle>
            <CardDescription className="text-xs">Members across all 10 levels</CardDescription>
          </CardHeader>
          <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
            {isLoading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 10 }).map((_, i) => (
                  <Skeleton key={i} className="h-10 w-full rounded-lg" />
                ))}
              </div>
            ) : (
              <div className="space-y-2">
                {Array.from({ length: 10 }).map((_, i) => {
                  const level = i + 1;
                  const stat = stats.find((s) => s.level === level);
                  const count = stat?.count || 0;
                  const maxCount = Math.max(...stats.map((s) => s.count), 1);
                  const percentage = count > 0 ? Math.max((count / maxCount) * 100, 8) : 0;

                  return (
                    <div
                      key={level}
                      className="flex items-center gap-3 py-1.5"
                      data-testid={`level-row-${level}`}
                    >
                      <div className="flex items-center gap-2 w-14 shrink-0">
                        <div
                          className={`w-5 h-5 rounded-md ${LEVEL_COLORS[i]} flex items-center justify-center`}
                        >
                          <span className="text-white text-[10px] font-bold">{level}</span>
                        </div>
                        <span className="text-xs text-muted-foreground font-medium">L{level}</span>
                      </div>
                      <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-full ${LEVEL_COLORS[i]} rounded-full transition-all duration-500`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                      <span className="font-bold text-xs w-8 text-right shrink-0">{count}</span>
                    </div>
                  );
                })}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="px-4 py-3 md:px-6 md:py-4">
            <CardTitle className="text-sm font-semibold">Team Members</CardTitle>
          </CardHeader>
          <CardContent className="px-4 pb-4 md:px-6 md:pb-6">
            {isLoading ? (
              <div className="space-y-2.5">
                {Array.from({ length: 5 }).map((_, i) => (
                  <Skeleton key={i} className="h-12 w-full rounded-xl" />
                ))}
              </div>
            ) : tree.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                <Users className="w-10 h-10 mx-auto mb-3 opacity-15" />
                <p className="font-medium text-sm">No team members yet</p>
                <p className="text-xs mt-1">Share your referral code to build your team</p>
              </div>
            ) : (
              <div className="space-y-2">
                {tree.slice(0, 30).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-muted/30"
                    data-testid={`team-member-${idx}`}
                  >
                    <div
                      className={`w-7 h-7 rounded-lg ${LEVEL_COLORS[item.level - 1]} flex items-center justify-center shrink-0`}
                    >
                      <span className="text-white text-[10px] font-bold">{item.level}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm truncate">
                        {item.user.name || "Anonymous"}
                      </p>
                      <p className="text-[11px] text-muted-foreground font-mono">{item.user.userId}</p>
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
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
