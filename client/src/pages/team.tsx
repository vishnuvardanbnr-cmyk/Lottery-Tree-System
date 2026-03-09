import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/lib/auth";
import { Users, TrendingUp, User, ChevronRight, Copy } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import type { User as UserType } from "@shared/schema";

const LEVEL_COLORS = [
  "bg-yellow-500",
  "bg-orange-500",
  "bg-green-500",
  "bg-blue-500",
  "bg-purple-500",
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
    <div className="p-6 space-y-6 max-w-6xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">My Team</h1>
        <p className="text-muted-foreground">Manage your referral network across 10 levels</p>
      </div>

      {/* Referral Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10">
          <CardContent className="p-5">
            <p className="text-sm text-muted-foreground mb-1">Your Referral Code</p>
            <p className="text-3xl font-bold font-mono tracking-widest text-primary mb-3">
              {user?.referralCode}
            </p>
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={copyReferralCode} data-testid="button-copy-code">
                <Copy className="w-3 h-3 mr-1" />
                Copy Code
              </Button>
              <Button size="sm" variant="outline" onClick={copyReferralLink} data-testid="button-copy-link">
                <Copy className="w-3 h-3 mr-1" />
                Copy Link
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-5 grid grid-cols-2 gap-4">
            <div>
              <p className="text-sm text-muted-foreground">Total Team</p>
              <p className="text-3xl font-bold text-foreground">{totalMembers}</p>
              <p className="text-xs text-muted-foreground">members</p>
            </div>
            <div>
              <p className="text-sm text-muted-foreground">Active Levels</p>
              <p className="text-3xl font-bold text-foreground">
                {stats.filter((s) => s.count > 0).length}
              </p>
              <p className="text-xs text-muted-foreground">of 10</p>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Level Stats */}
      <Card>
        <CardHeader>
          <CardTitle>Team by Level</CardTitle>
          <CardDescription>Your referral network breakdown across all 10 levels</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : (
            <div className="space-y-3">
              {Array.from({ length: 10 }).map((_, i) => {
                const level = i + 1;
                const stat = stats.find((s) => s.level === level);
                const count = stat?.count || 0;
                const maxCount = Math.max(...stats.map((s) => s.count), 1);
                const percentage = count > 0 ? Math.max((count / maxCount) * 100, 8) : 0;

                return (
                  <div key={level} className="flex items-center gap-4" data-testid={`level-row-${level}`}>
                    <div className="flex items-center gap-2 w-20 shrink-0">
                      <div
                        className={`w-6 h-6 rounded-full ${LEVEL_COLORS[i]} flex items-center justify-center`}
                      >
                        <span className="text-white text-xs font-bold">{level}</span>
                      </div>
                      <span className="text-sm text-muted-foreground">Level {level}</span>
                    </div>
                    <div className="flex-1 bg-muted rounded-full h-2 overflow-hidden">
                      <div
                        className={`h-full ${LEVEL_COLORS[i]} rounded-full transition-all duration-500`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="w-16 text-right shrink-0">
                      <span className="font-bold text-sm">{count}</span>
                      <span className="text-xs text-muted-foreground ml-1">
                        {count === 1 ? "member" : "members"}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Recent Team Members */}
      <Card>
        <CardHeader>
          <CardTitle>Team Members</CardTitle>
          <CardDescription>People you've brought into the network</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full" />
              ))}
            </div>
          ) : tree.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <Users className="w-12 h-12 mx-auto mb-3 opacity-20" />
              <p className="font-medium">No team members yet</p>
              <p className="text-sm">Share your referral code to start building your team</p>
            </div>
          ) : (
            <div className="space-y-2">
              {tree.slice(0, 30).map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-3 p-3 rounded-md bg-muted/30"
                  data-testid={`team-member-${idx}`}
                >
                  <div
                    className={`w-8 h-8 rounded-full ${LEVEL_COLORS[item.level - 1]} flex items-center justify-center shrink-0`}
                  >
                    <span className="text-white text-xs font-bold">{item.level}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="font-medium text-sm truncate">
                        {item.user.name || "Anonymous"}
                      </p>
                      <Badge variant="outline" className="text-xs shrink-0">
                        Level {item.level}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground font-mono">{item.user.userId}</p>
                  </div>
                  <Badge
                    variant={item.user.status === "active" ? "default" : "secondary"}
                    className="shrink-0"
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
  );
}
