import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Mail, Loader2 } from "lucide-react";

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
    <div className="min-h-screen relative overflow-hidden flex flex-col items-center justify-center">
      <div className="absolute inset-0 bg-gradient-to-b from-red-700 via-red-900 to-[#0f0404]" />
      <div className="absolute inset-0">
        <div className="absolute -top-20 -left-20 w-72 h-72 rounded-full bg-orange-500/25 blur-[100px]" />
        <div className="absolute top-32 right-0 w-64 h-64 rounded-full bg-red-500/20 blur-[80px]" />
        <div className="absolute top-60 left-1/4 w-48 h-48 rounded-full bg-amber-400/10 blur-[70px]" />
      </div>

      <div className="relative w-full max-w-md px-6 py-12">
        <div className="flex items-center gap-2.5 justify-center mb-10">
          <div className="w-11 h-11 rounded-2xl bg-white/12 flex items-center justify-center backdrop-blur-sm border border-white/10 shadow-lg">
            <Zap className="w-6 h-6 text-amber-300" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">LottoChain</span>
        </div>

        <div className="bg-[#1a0a0a]/80 rounded-2xl p-6 border border-white/[0.06] backdrop-blur-xl shadow-2xl shadow-black/30">
          <div className="flex items-center gap-2.5 mb-1">
            <div className="w-8 h-8 rounded-xl bg-red-500/15 flex items-center justify-center">
              <Mail className="w-4 h-4 text-red-400" />
            </div>
            <h3 className="text-base font-bold text-white">Email Login</h3>
          </div>
          <p className="text-white/30 text-xs mb-5 ml-[42px]">
            Sign in with a one-time password sent to your email
          </p>

          <div className="space-y-4">
            <div className="space-y-1.5">
              <Label className="text-sm font-medium text-white/70">Email Address</Label>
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
                  <Label className="text-sm font-medium text-white/70">Enter OTP</Label>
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
        </div>

        <p className="text-white/20 text-xs text-center mt-8">
          &copy; 2025 LottoChain. All rights reserved.
        </p>
      </div>
    </div>
  );
}
