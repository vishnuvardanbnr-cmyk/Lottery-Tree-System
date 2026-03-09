import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Loader2, Users, ArrowRight } from "lucide-react";

export default function ActivatePage() {
  const [location, navigate] = useLocation();
  const { setUser } = useAuth();
  const { toast } = useToast();

  const params = new URLSearchParams(location.split("?")[1] || "");
  const walletAddress = params.get("wallet") || "";

  const [referralCode, setReferralCode] = useState("");
  const [isActivating, setIsActivating] = useState(false);

  const activate = async () => {
    setIsActivating(true);
    try {
      const res = await apiRequest("POST", "/api/auth/wallet/register", {
        walletAddress,
        referralCode: referralCode.toUpperCase() || undefined,
      });
      const data = await res.json();
      setUser(data.user);
      navigate("/profile-setup");
    } catch (err: any) {
      toast({ title: "Activation failed", description: err.message, variant: "destructive" });
    } finally {
      setIsActivating(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-950 px-6 pt-10 pb-8 md:hidden relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-violet-500 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">LottoChain</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Activate Account</h1>
          <p className="text-white/60 text-sm mt-1">Join the community with a referral code</p>
        </div>
      </div>

      <div className="flex-1 flex items-start md:items-center justify-center px-5 py-6 md:p-8">
        <div className="w-full max-w-md">
          <div className="hidden md:flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center">
              <Zap className="w-6 h-6 text-white" />
            </div>
            <span className="text-2xl font-bold">LottoChain</span>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center mb-2">
                <Users className="w-5 h-5 text-primary" />
              </div>
              <CardTitle className="text-lg hidden md:block">Activate Account</CardTitle>
              <CardDescription className="text-sm">
                Enter a referral code or skip to join without one.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="p-3 bg-muted/50 rounded-xl">
                <p className="text-[11px] text-muted-foreground font-medium">Connected wallet</p>
                <p className="text-sm font-mono font-medium truncate mt-0.5">{walletAddress || "No wallet"}</p>
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Referral Code (Optional)</Label>
                <Input
                  placeholder="e.g. ABC12345"
                  value={referralCode}
                  onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                  className="font-mono uppercase tracking-widest h-11"
                  maxLength={8}
                  data-testid="input-referral-code"
                />
                <p className="text-xs text-muted-foreground">
                  Connects you to your sponsor's team
                </p>
              </div>

              <div className="space-y-3">
                <Button
                  onClick={activate}
                  disabled={isActivating}
                  className="w-full h-11 font-semibold"
                  data-testid="button-activate"
                >
                  {isActivating ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ArrowRight className="w-4 h-4 mr-2" />}
                  {isActivating ? "Activating..." : "Activate Account"}
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate("/")}
                  className="w-full"
                  data-testid="button-back"
                >
                  Back to login
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
