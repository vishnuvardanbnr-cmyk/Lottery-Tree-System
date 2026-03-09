import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Mail, Loader2, ShieldCheck, Trophy, Users, Sparkles } from "lucide-react";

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

  const loginForm = (isMobile: boolean) => (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label className={`text-sm font-medium ${isMobile ? "text-white/80" : "text-white/70"}`}>Email Address</Label>
        <Input
          type="email"
          placeholder="you@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          disabled={otpSent}
          className="h-12 rounded-xl bg-white/[0.07] border-white/[0.08] text-white placeholder:text-white/25 focus:border-red-500/50 focus:ring-red-500/20 transition-all"
          data-testid="input-email"
        />
      </div>

      {!otpSent ? (
        <Button
          onClick={sendOtp}
          disabled={isSendingOtp}
          className="w-full h-12 text-sm font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg shadow-red-900/40 transition-all active:scale-[0.98]"
          data-testid="button-send-otp"
        >
          {isSendingOtp && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
          {isSendingOtp ? "Sending..." : "Send OTP"}
        </Button>
      ) : (
        <>
          <div className="space-y-1.5">
            <Label className={`text-sm font-medium ${isMobile ? "text-white/80" : "text-white/70"}`}>Enter OTP</Label>
            <Input
              type="text"
              placeholder="000000"
              value={otp}
              onChange={(e) => setOtp(e.target.value)}
              maxLength={6}
              className="text-center text-2xl tracking-[0.5em] font-mono h-14 rounded-xl bg-white/[0.07] border-white/[0.08] text-white placeholder:text-white/25 focus:border-red-500/50 focus:ring-red-500/20"
              data-testid="input-otp"
            />
            <p className="text-xs text-white/35 pt-0.5">
              Code sent to <span className="text-white/50">{email}</span>.{" "}
              <button
                className="text-amber-400/80 hover:text-amber-400 underline underline-offset-2 font-medium transition-colors"
                onClick={() => { setOtpSent(false); setOtp(""); }}
              >
                Change
              </button>
            </p>
          </div>
          <Button
            onClick={verifyOtp}
            disabled={isVerifying}
            className="w-full h-12 text-sm font-bold bg-red-600 hover:bg-red-500 text-white rounded-xl shadow-lg shadow-red-900/40 transition-all active:scale-[0.98]"
            data-testid="button-verify-otp"
          >
            {isVerifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
            {isVerifying ? "Verifying..." : "Verify & Login"}
          </Button>
        </>
      )}
    </div>
  );

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* ========== DESKTOP ========== */}
      <div className="hidden lg:flex flex-col justify-between w-[55%] relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-700 via-red-800 to-red-950" />
        <div className="absolute inset-0">
          <div className="absolute top-0 left-0 w-[500px] h-[500px] rounded-full bg-orange-500/20 blur-[120px]" />
          <div className="absolute bottom-0 right-0 w-[400px] h-[400px] rounded-full bg-red-500/25 blur-[100px]" />
          <div className="absolute top-1/2 left-1/3 w-[300px] h-[300px] rounded-full bg-amber-400/10 blur-[80px]" />
        </div>

        <div className="relative p-12">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-white/15 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-lg">
              <Zap className="w-6 h-6 text-amber-300" />
            </div>
            <span className="text-2xl font-bold text-white tracking-tight">LottoChain</span>
          </div>
        </div>

        <div className="relative px-12">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 border border-white/10 mb-6">
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span className="text-xs font-medium text-white/80">Blockchain Powered</span>
          </div>
          <h1 className="text-[3.5rem] font-extrabold text-white leading-[1.1] mb-6">
            The Future of<br />
            <span className="bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 bg-clip-text text-transparent">Decentralized</span><br />
            Lottery
          </h1>
          <p className="text-white/60 text-lg mb-12 max-w-md leading-relaxed">
            Transparent, fair, and powered by blockchain technology. Win big with verifiable randomness.
          </p>
          <div className="grid grid-cols-3 gap-4 max-w-lg">
            {[
              { icon: ShieldCheck, label: "Transparent", sub: "On-chain draws" },
              { icon: Trophy, label: "Big Prizes", sub: "Real USDT rewards" },
              { icon: Users, label: "Community", sub: "10-level referrals" },
            ].map((feature) => (
              <div key={feature.label} className="bg-white/[0.07] rounded-2xl p-4 backdrop-blur-sm border border-white/[0.06] hover:bg-white/[0.1] transition-colors group">
                <feature.icon className="w-5 h-5 text-amber-300 mb-3 group-hover:scale-110 transition-transform" />
                <p className="text-white font-semibold text-sm">{feature.label}</p>
                <p className="text-white/40 text-xs mt-0.5">{feature.sub}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative p-12 text-white/30 text-sm">
          &copy; 2025 LottoChain. All rights reserved.
        </div>
      </div>

      <div className="hidden lg:flex flex-1 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-red-950 via-[#1a0808] to-[#110505]" />
        <div className="absolute top-0 left-0 w-[300px] h-[300px] rounded-full bg-red-900/30 blur-[100px]" />

        <div className="relative w-full max-w-md px-10">
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-white">Welcome back</h2>
            <p className="text-white/40 mt-2 text-sm">Sign in with your email to continue</p>
          </div>

          <div className="bg-white/[0.04] rounded-2xl p-6 border border-white/[0.06] backdrop-blur-sm">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center">
                <Mail className="w-4 h-4 text-red-400" />
              </div>
              <h3 className="text-base font-bold text-white">Email Login</h3>
            </div>
            <p className="text-white/35 text-xs mb-5 ml-[42px]">One-time password sent to your email</p>

            {loginForm(false)}
          </div>
        </div>
      </div>

      {/* ========== MOBILE ========== */}
      <div className="lg:hidden min-h-screen relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-red-700 via-red-900 to-[#0f0404]" />
        <div className="absolute inset-0">
          <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-orange-500/25 blur-[100px]" />
          <div className="absolute top-32 right-0 w-64 h-64 rounded-full bg-red-500/20 blur-[80px]" />
          <div className="absolute top-60 left-1/4 w-48 h-48 rounded-full bg-amber-400/10 blur-[70px]" />
        </div>

        <div className="relative px-6 pt-14 pb-8">
          <div className="flex items-center gap-2.5 mb-10">
            <div className="w-10 h-10 rounded-2xl bg-white/12 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-lg">
              <Zap className="w-5 h-5 text-amber-300" />
            </div>
            <span className="text-xl font-bold text-white tracking-tight">LottoChain</span>
          </div>

          <h1 className="text-[2rem] font-extrabold text-white leading-[1.15] mb-1">
            Decentralized
          </h1>
          <h1 className="text-[2rem] font-extrabold leading-[1.15] mb-4 bg-gradient-to-r from-amber-300 via-yellow-300 to-amber-400 bg-clip-text text-transparent">
            Lottery Platform
          </h1>
          <p className="text-white/50 text-sm max-w-[280px] leading-relaxed">
            Fair, transparent, and powered by blockchain.
            Win big with verifiable randomness.
          </p>
        </div>

        <div className="relative flex gap-2.5 px-6 mb-8">
          {[
            { icon: ShieldCheck, label: "Transparent" },
            { icon: Trophy, label: "Big Prizes" },
            { icon: Users, label: "Community" },
          ].map((f) => (
            <div key={f.label} className="flex-1 bg-white/[0.06] rounded-2xl py-3.5 px-2 backdrop-blur-sm border border-white/[0.06] flex flex-col items-center gap-1.5">
              <f.icon className="w-5 h-5 text-red-400" />
              <span className="text-[11px] font-semibold text-white/80">{f.label}</span>
            </div>
          ))}
        </div>

        <div className="relative px-6 pb-12">
          <div className="mb-5">
            <h2 className="text-xl font-bold text-white">Get Started</h2>
            <p className="text-white/35 text-sm mt-1">Sign in with your email</p>
          </div>

          <div className="bg-[#1a0a0a]/80 rounded-2xl p-5 border border-white/[0.06] backdrop-blur-xl shadow-2xl shadow-black/30">
            <div className="flex items-center gap-2.5 mb-1">
              <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center">
                <Mail className="w-4 h-4 text-red-400" />
              </div>
              <h3 className="text-base font-bold text-white">Email Login</h3>
            </div>
            <p className="text-white/30 text-xs mb-5 ml-[42px]">
              Sign in with a one-time password sent to your email
            </p>

            {loginForm(true)}
          </div>
        </div>
      </div>
    </div>
  );
}
