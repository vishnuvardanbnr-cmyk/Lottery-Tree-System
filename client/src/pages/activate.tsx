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
    <div className="min-h-screen bg-background flex items-center justify-center p-8">
      <div className="w-full max-w-md">
        <div className="flex items-center gap-3 mb-10">
          <div className="w-10 h-10 rounded-md bg-primary flex items-center justify-center">
            <Zap className="w-6 h-6 text-primary-foreground" />
          </div>
          <span className="text-2xl font-bold">LottoChain</span>
        </div>

        <Card>
          <CardHeader>
            <div className="w-12 h-12 rounded-md bg-primary/10 flex items-center justify-center mb-2">
              <Users className="w-6 h-6 text-primary" />
            </div>
            <CardTitle className="text-2xl">Activate Account</CardTitle>
            <CardDescription>
              Enter a referral code to join the LottoChain community, or skip to join without a referral.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="p-3 bg-muted rounded-md">
              <p className="text-xs text-muted-foreground">Connected wallet</p>
              <p className="text-sm font-mono font-medium truncate">{walletAddress || "No wallet"}</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="referral">Referral Code (Optional)</Label>
              <Input
                id="referral"
                placeholder="e.g. ABC12345"
                value={referralCode}
                onChange={(e) => setReferralCode(e.target.value.toUpperCase())}
                className="font-mono uppercase tracking-widest"
                maxLength={8}
                data-testid="input-referral-code"
              />
              <p className="text-xs text-muted-foreground">
                A referral code connects you to your sponsor's team
              </p>
            </div>

            <div className="space-y-3">
              <Button
                onClick={activate}
                disabled={isActivating}
                className="w-full"
                size="lg"
                data-testid="button-activate"
              >
                {isActivating ? (
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                ) : (
                  <ArrowRight className="w-4 h-4 mr-2" />
                )}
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
  );
}
