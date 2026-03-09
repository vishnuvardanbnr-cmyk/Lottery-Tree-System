import { useState } from "react";
import { useLocation } from "wouter";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Mail, Loader2, Lock, Shield } from "lucide-react";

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
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center" style={{ background: '#0a0404' }}>
      <div className="absolute inset-0">
        <div className="absolute top-[-20%] left-[-20%] w-[70%] h-[70%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(185,28,28,0.2) 0%, transparent 60%)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[50%] h-[50%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(146,64,14,0.1) 0%, transparent 60%)' }} />
        <div className="absolute top-[30%] right-[20%] w-32 h-32 rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 70%)' }} />
      </div>

      <div className="relative z-10 w-full max-w-[400px] px-6">
        <div className="flex flex-col items-center mb-10">
          <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-5" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 8px 32px -8px rgba(185,28,28,0.5), inset 0 1px 0 rgba(255,255,255,0.15)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <Zap className="w-8 h-8 text-amber-300" />
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">LottoChain</h1>
          <p className="text-white/20 text-[11px] mt-1.5 tracking-[0.3em] uppercase font-semibold">Decentralized Lottery</p>
        </div>

        <div className="rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(180deg, rgba(255,255,255,0.04) 0%, rgba(255,255,255,0.01) 100%)', boxShadow: '0 25px 60px -12px rgba(0,0,0,0.5)', border: '1px solid rgba(255,255,255,0.06)' }}>
          <div className="p-6 pb-7">
            <div className="text-center mb-6">
              <div className="w-12 h-12 rounded-xl flex items-center justify-center mx-auto mb-3" style={{ background: 'rgba(185,28,28,0.1)', border: '1px solid rgba(185,28,28,0.12)' }}>
                <Lock className="w-5 h-5 text-red-400" />
              </div>
              <h2 className="text-lg font-black text-white">Welcome Back</h2>
              <p className="text-white/25 text-[13px] mt-1">Sign in with your email to continue</p>
            </div>

            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-white/30 uppercase tracking-widest">Email Address</Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-white/15" />
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    disabled={otpSent}
                    className="h-12 pl-10 rounded-xl text-sm"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                    data-testid="input-email"
                  />
                </div>
              </div>

              {otpSent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <Label className="text-[11px] font-bold text-white/30 uppercase tracking-widest">Verification Code</Label>
                    <button
                      className="text-[11px] text-amber-400/60 hover:text-amber-400 font-semibold transition-colors"
                      onClick={() => { setOtpSent(false); setOtp(""); }}
                      data-testid="button-change-email"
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
                    className="text-center text-[1.75rem] tracking-[0.6em] font-mono h-14 rounded-xl"
                    style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.06)' }}
                    data-testid="input-otp"
                  />
                  <p className="text-[11px] text-white/15 text-center">
                    We sent a 6-digit code to <span className="text-white/30">{email}</span>
                  </p>
                </div>
              )}

              {!otpSent ? (
                <button
                  onClick={sendOtp}
                  disabled={isSendingOtp}
                  className="w-full h-12 text-sm font-bold rounded-xl text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    boxShadow: '0 8px 24px -4px rgba(185, 28, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                  data-testid="button-send-otp"
                >
                  {isSendingOtp && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isSendingOtp ? "Sending..." : "Send OTP"}
                </button>
              ) : (
                <button
                  onClick={verifyOtp}
                  disabled={isVerifying}
                  className="w-full h-12 text-sm font-bold rounded-xl text-white flex items-center justify-center gap-2 transition-all active:scale-[0.98] disabled:opacity-50"
                  style={{
                    background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
                    boxShadow: '0 8px 24px -4px rgba(185, 28, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)',
                  }}
                  data-testid="button-verify-otp"
                >
                  {isVerifying && <Loader2 className="w-4 h-4 animate-spin" />}
                  {isVerifying ? "Verifying..." : "Verify & Login"}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2 mt-8">
          <Shield className="w-3 h-3 text-white/10" />
          <p className="text-white/10 text-[11px] font-medium">
            Secured by blockchain technology
          </p>
        </div>
      </div>
    </div>
  );
}
