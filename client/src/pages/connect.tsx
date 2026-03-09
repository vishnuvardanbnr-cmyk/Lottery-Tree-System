import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Mail, Loader2, ShieldCheck, Trophy, Users } from "lucide-react";

export default function ConnectPage() {
  const [location, navigate] = useLocation();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const urlParams = new URLSearchParams(window.location.search);
  const referralCode = urlParams.get("ref") || "";

  const sendOtp = async () => {
    if (!email) {
      toast({ title: "Enter your email", variant: "destructive" });
      return;
    }
    setIsSendingOtp(true);
    try {
      await apiRequest("POST", "/api/auth/email/send-otp", { email });
      setOtpSent(true);
      toast({ title: "OTP sent!", description: "Check your email for the code" });
    } catch (err: any) {
      toast({ title: "Failed to send OTP", description: err.message, variant: "destructive" });
    } finally {
      setIsSendingOtp(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      toast({ title: "Enter the OTP", variant: "destructive" });
      return;
    }
    setIsVerifying(true);
    try {
      const res = await apiRequest("POST", "/api/auth/email/verify-otp", { email, otp, referralCode });
      const data = await res.json();
      setUser(data.user);
      if (data.isNew || !data.user.profileComplete) {
        navigate("/profile-setup");
      } else {
        navigate("/dashboard");
      }
    } catch (err: any) {
      toast({ title: "OTP verification failed", description: err.message, variant: "destructive" });
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Desktop: left panel */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-red-900 via-red-700 to-red-950 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-red-500 blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-amber-500 blur-3xl" />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Zap className="w-6 h-6 text-amber-300" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">LottoChain</span>
        </div>
        <div className="relative">
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            The Future of<br />
            <span className="text-amber-300">Decentralized</span><br />
            Lottery
          </h1>
          <p className="text-white/80 text-lg mb-10 max-w-sm">
            Transparent, fair, and powered by blockchain technology. Win big with verifiable randomness.
          </p>
          <div className="grid grid-cols-3 gap-4">
            {[
              { icon: ShieldCheck, label: "Transparent", sub: "On-chain draws" },
              { icon: Trophy, label: "Big Prizes", sub: "Real rewards" },
              { icon: Users, label: "Community", sub: "10-level rewards" },
            ].map((feature) => (
              <div key={feature.label} className="bg-white/10 rounded-xl p-4 backdrop-blur-sm border border-white/5">
                <feature.icon className="w-5 h-5 text-amber-300 mb-2" />
                <p className="text-white font-semibold text-sm">{feature.label}</p>
                <p className="text-white/60 text-xs">{feature.sub}</p>
              </div>
            ))}
          </div>
        </div>
        <div className="relative text-white/40 text-sm">
          &copy; 2025 LottoChain. All rights reserved.
        </div>
      </div>

      {/* Desktop: right panel */}
      <div className="hidden lg:flex flex-1 items-center justify-center bg-gradient-to-b from-red-950 via-red-950/80 to-background p-8">
        <div className="w-full max-w-md">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white">Welcome back</h2>
            <p className="text-white/60 mt-2">Sign in with your email to continue</p>
          </div>
          <Card className="bg-card/90 backdrop-blur-sm border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Mail className="w-5 h-5" />
                Email Login
              </CardTitle>
              <CardDescription className="text-sm">
                Sign in with a one-time password sent to your email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Email Address</Label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={otpSent}
                  className="h-11"
                  data-testid="input-email"
                />
              </div>
              {!otpSent ? (
                <Button
                  onClick={sendOtp}
                  disabled={isSendingOtp}
                  className="w-full h-11 text-sm font-semibold bg-red-600 hover:bg-red-700"
                  data-testid="button-send-otp"
                >
                  {isSendingOtp && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isSendingOtp ? "Sending..." : "Send OTP"}
                </Button>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-sm">Enter OTP</Label>
                    <Input
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
                      className="text-center text-2xl tracking-[0.4em] font-mono h-14"
                      data-testid="input-otp"
                    />
                    <p className="text-xs text-muted-foreground">
                      Code sent to {email}.{" "}
                      <button
                        className="text-red-400 underline font-medium"
                        onClick={() => { setOtpSent(false); setOtp(""); }}
                      >
                        Change email
                      </button>
                    </p>
                  </div>
                  <Button
                    onClick={verifyOtp}
                    disabled={isVerifying}
                    className="w-full h-11 text-sm font-semibold bg-red-600 hover:bg-red-700"
                    data-testid="button-verify-otp"
                  >
                    {isVerifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {isVerifying ? "Verifying..." : "Verify & Login"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Mobile: full red gradient background */}
      <div className="lg:hidden min-h-screen bg-gradient-to-b from-red-800 via-red-900 to-red-950 relative overflow-hidden">
        <div className="absolute inset-0 opacity-20">
          <div className="absolute -top-10 -left-10 w-48 h-48 rounded-full bg-red-500 blur-3xl" />
          <div className="absolute top-1/4 right-0 w-56 h-56 rounded-full bg-amber-500 blur-3xl" />
          <div className="absolute bottom-20 left-10 w-40 h-40 rounded-full bg-red-400 blur-3xl" />
        </div>

        <div className="relative px-6 pt-12 pb-6">
          <div className="flex items-center gap-2.5 mb-8">
            <div className="w-10 h-10 rounded-xl bg-white/15 flex items-center justify-center backdrop-blur-sm">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">LottoChain</span>
          </div>
          <h1 className="text-3xl font-bold text-white mb-1 leading-snug">
            Decentralized
          </h1>
          <h1 className="text-3xl font-bold text-amber-400 mb-3 leading-snug">
            Lottery Platform
          </h1>
          <p className="text-white/70 text-sm max-w-xs leading-relaxed">
            Fair, transparent, and powered by blockchain.<br />
            Win big with verifiable randomness.
          </p>
        </div>

        <div className="relative flex gap-3 px-6 mb-8">
          {[
            { icon: ShieldCheck, label: "Transparent" },
            { icon: Trophy, label: "Big Prizes" },
            { icon: Users, label: "Community" },
          ].map((f) => (
            <div key={f.label} className="flex-1 bg-black/25 rounded-xl p-3 backdrop-blur-sm border border-white/10 flex flex-col items-center">
              <f.icon className="w-4 h-4 text-red-400 mb-1" />
              <span className="text-[11px] font-medium text-white/90">{f.label}</span>
            </div>
          ))}
        </div>

        <div className="relative px-5 pb-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white">Get Started</h2>
            <p className="text-white/50 text-sm mt-1">Sign in with your email</p>
          </div>

          <Card className="bg-black/40 backdrop-blur-md border-white/10">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2 text-white">
                <Mail className="w-5 h-5" />
                Email Login
              </CardTitle>
              <CardDescription className="text-sm text-white/50">
                Sign in with a one-time password sent to your email
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm text-white/80">Email Address</Label>
                <Input
                  type="email"
                  placeholder="you@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  disabled={otpSent}
                  className="h-11 bg-white/10 border-white/15 text-white placeholder:text-white/30"
                  data-testid="input-email-mobile"
                />
              </div>

              {!otpSent ? (
                <Button
                  onClick={sendOtp}
                  disabled={isSendingOtp}
                  className="w-full h-11 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white"
                  data-testid="button-send-otp-mobile"
                >
                  {isSendingOtp && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isSendingOtp ? "Sending..." : "Send OTP"}
                </Button>
              ) : (
                <>
                  <div className="space-y-2">
                    <Label className="text-sm text-white/80">Enter OTP</Label>
                    <Input
                      type="text"
                      placeholder="000000"
                      value={otp}
                      onChange={(e) => setOtp(e.target.value)}
                      maxLength={6}
                      className="text-center text-2xl tracking-[0.4em] font-mono h-14 bg-white/10 border-white/15 text-white placeholder:text-white/30"
                      data-testid="input-otp-mobile"
                    />
                    <p className="text-xs text-white/40">
                      Code sent to {email}.{" "}
                      <button
                        className="text-red-400 underline font-medium"
                        onClick={() => { setOtpSent(false); setOtp(""); }}
                      >
                        Change email
                      </button>
                    </p>
                  </div>
                  <Button
                    onClick={verifyOtp}
                    disabled={isVerifying}
                    className="w-full h-11 text-sm font-semibold bg-red-600 hover:bg-red-700 text-white"
                    data-testid="button-verify-otp-mobile"
                  >
                    {isVerifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                    {isVerifying ? "Verifying..." : "Verify & Login"}
                  </Button>
                </>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
