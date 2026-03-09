import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Mail, Loader2, Lock } from "lucide-react";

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
    <div className="connect-page min-h-screen relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[#1a0505]" />
      <div className="absolute inset-0 bg-gradient-to-br from-red-800/90 via-red-900/70 to-transparent" />
      <div className="absolute top-0 left-0 w-[60%] h-[60%] bg-gradient-to-br from-red-600/40 via-red-700/20 to-transparent rounded-full blur-[80px] -translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-gradient-to-tl from-orange-600/15 via-red-800/10 to-transparent rounded-full blur-[60px] translate-x-1/4 translate-y-1/4" />
      <div className="absolute top-1/3 right-1/4 w-32 h-32 bg-amber-500/8 rounded-full blur-[50px]" />

      <div className="relative z-10 w-full max-w-[400px] px-6">
        <div className="flex flex-col items-center mb-12">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-red-500 to-red-700 flex items-center justify-center shadow-xl shadow-red-900/50 mb-4 border border-red-400/20">
            <Zap className="w-7 h-7 text-amber-300 drop-shadow-sm" />
          </div>
          <h1 className="text-2xl font-bold text-white tracking-tight">LottoChain</h1>
          <p className="text-white/30 text-xs mt-1 tracking-widest uppercase font-medium">Decentralized Lottery</p>
        </div>

        <div className="rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)', boxShadow: '0 25px 60px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
          <div className="p-6 pb-7">
            <div className="text-center mb-6">
              <div className="w-10 h-10 rounded-xl bg-red-500/10 flex items-center justify-center mx-auto mb-3 border border-red-500/10">
                <Lock className="w-5 h-5 text-red-400" />
              </div>
              <h2 className="text-lg font-bold text-white">Welcome Back</h2>
              <p className="text-white/35 text-[13px] mt-1">Sign in with your email to continue</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[13px] font-semibold text-white/60 uppercase tracking-wider">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/20" />
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={otpSent}
                    className="h-12 pl-10 rounded-xl bg-white/[0.05] border-white/[0.07] text-white placeholder:text-white/20 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20 focus:bg-white/[0.07] transition-all text-sm"
                    data-testid="input-email"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-[13px] font-semibold text-white/60 uppercase tracking-wider">Verification Code</Label>
                    <button
                      className="text-[11px] text-amber-400/70 hover:text-amber-400 font-semibold transition-colors"
                      onClick={() => { setOtpSent(false); setOtp(""); }}
                    >
                      Change email
                    </button>
                  </div>
                  <Input
                    type="text"
                    placeholder="000000"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    maxLength={6}
                    className="text-center text-[1.75rem] tracking-[0.6em] font-mono h-14 rounded-xl bg-white/[0.05] border-white/[0.07] text-white placeholder:text-white/15 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20 focus:bg-white/[0.07] transition-all"
                    data-testid="input-otp"
                  />
                  <p className="text-[11px] text-white/25 text-center">
                    We sent a 6-digit code to <span className="text-white/40">{email}</span>
                  </p>
                </div>
              )}

              {!otpSent ? (
                <Button
                  onClick={sendOtp}
                  disabled={isSendingOtp}
                  className="w-full h-12 text-sm font-bold rounded-xl transition-all active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    boxShadow: '0 8px 24px -4px rgba(185, 28, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                  data-testid="button-send-otp"
                >
                  {isSendingOtp && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isSendingOtp ? "Sending..." : "Send OTP"}
                </Button>
              ) : (
                <Button
                  onClick={verifyOtp}
                  disabled={isVerifying}
                  className="w-full h-12 text-sm font-bold rounded-xl transition-all active:scale-[0.98]"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    boxShadow: '0 8px 24px -4px rgba(185, 28, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                  data-testid="button-verify-otp"
                >
                  {isVerifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                  {isVerifying ? "Verifying..." : "Verify & Login"}
                </Button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-8">
          <Lock className="w-3 h-3 text-white/15" />
          <p className="text-white/15 text-[11px] font-medium">
            Secured by blockchain technology
          </p>
        </div>
      </div>
    </div>
  );
}
