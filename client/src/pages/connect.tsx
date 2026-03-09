import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Wallet, Mail, Loader2, ShieldCheck, Trophy, Users } from "lucide-react";

declare global {
  interface Window {
    ethereum?: any;
  }
}

export default function ConnectPage() {
  const [, navigate] = useLocation();
  const { setUser } = useAuth();
  const { toast } = useToast();
  const [isConnecting, setIsConnecting] = useState(false);
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);

  const connectWallet = async () => {
    if (!window.ethereum) {
      toast({
        title: "MetaMask not found",
        description: "Please install MetaMask or another Web3 wallet",
        variant: "destructive",
      });
      return;
    }

    setIsConnecting(true);
    try {
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const walletAddress = accounts[0];

      const res = await apiRequest("POST", "/api/auth/wallet", { walletAddress });
      const data = await res.json();

      if (data.user) {
        setUser(data.user);
        if (!data.user.profileComplete) {
          navigate("/profile-setup");
        } else {
          navigate("/dashboard");
        }
      } else {
        navigate(`/activate?wallet=${walletAddress}`);
      }
    } catch (err: any) {
      toast({ title: "Connection failed", description: err.message, variant: "destructive" });
    } finally {
      setIsConnecting(false);
    }
  };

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
      const res = await apiRequest("POST", "/api/auth/email/verify-otp", { email, otp });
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
    <div className="min-h-screen bg-background flex flex-col lg:flex-row">
      {/* Left hero panel - desktop */}
      <div className="hidden lg:flex flex-col justify-between w-1/2 bg-gradient-to-br from-primary/90 via-primary to-purple-800 p-12 relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-20 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-20 right-10 w-80 h-80 rounded-full bg-yellow-300 blur-3xl" />
        </div>
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
            <Zap className="w-6 h-6 text-white" />
          </div>
          <span className="text-2xl font-bold text-white tracking-tight">LottoChain</span>
        </div>
        <div className="relative">
          <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
            The Future of<br />
            <span className="text-yellow-300">Decentralized</span><br />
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
                <feature.icon className="w-5 h-5 text-yellow-300 mb-2" />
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

      {/* Mobile hero header */}
      <div className="lg:hidden relative overflow-hidden">
        <div className="bg-gradient-to-br from-primary via-primary/95 to-purple-800 px-6 pt-12 pb-10 relative">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-white blur-3xl" />
            <div className="absolute bottom-0 right-0 w-48 h-48 rounded-full bg-yellow-300 blur-3xl" />
          </div>
          <div className="relative">
            <div className="flex items-center gap-2.5 mb-6">
              <div className="w-10 h-10 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
                <Zap className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white tracking-tight">LottoChain</span>
            </div>
            <h1 className="text-3xl font-bold text-white mb-2 leading-snug">
              Decentralized<br />
              <span className="text-yellow-300">Lottery Platform</span>
            </h1>
            <p className="text-white/70 text-sm max-w-xs">
              Fair, transparent, and powered by blockchain. Win big with verifiable randomness.
            </p>
          </div>
        </div>
        <div className="flex gap-3 px-6 -mt-5 relative z-10">
          {[
            { icon: ShieldCheck, label: "Transparent" },
            { icon: Trophy, label: "Big Prizes" },
            { icon: Users, label: "Community" },
          ].map((f) => (
            <div key={f.label} className="flex-1 bg-card rounded-xl p-3 border border-border shadow-sm flex flex-col items-center">
              <f.icon className="w-4 h-4 text-primary mb-1" />
              <span className="text-[11px] font-medium text-foreground">{f.label}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right auth panel */}
      <div className="flex-1 flex items-start lg:items-center justify-center px-5 py-8 lg:p-8">
        <div className="w-full max-w-md">
          <div className="hidden lg:block mb-8">
            <h2 className="text-3xl font-bold text-foreground">Welcome back</h2>
            <p className="text-muted-foreground mt-2">Connect your wallet or sign in with email</p>
          </div>
          <div className="lg:hidden mb-6">
            <h2 className="text-xl font-bold text-foreground">Get Started</h2>
            <p className="text-muted-foreground text-sm mt-1">Connect wallet or sign in with email</p>
          </div>

          <Tabs defaultValue="wallet" className="w-full">
            <TabsList className="grid w-full grid-cols-2 mb-5 h-11">
              <TabsTrigger value="wallet" data-testid="tab-wallet" className="text-sm">
                <Wallet className="w-4 h-4 mr-2" />
                Wallet
              </TabsTrigger>
              <TabsTrigger value="email" data-testid="tab-email" className="text-sm">
                <Mail className="w-4 h-4 mr-2" />
                Email
              </TabsTrigger>
            </TabsList>

            <TabsContent value="wallet">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Connect Wallet</CardTitle>
                  <CardDescription className="text-sm">
                    Use MetaMask or any Web3 wallet
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Button
                    onClick={connectWallet}
                    disabled={isConnecting}
                    className="w-full h-12 text-sm font-semibold"
                    data-testid="button-connect-wallet"
                  >
                    {isConnecting ? (
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    ) : (
                      <Wallet className="w-5 h-5 mr-2" />
                    )}
                    {isConnecting ? "Connecting..." : "Connect with MetaMask"}
                  </Button>
                  <p className="text-xs text-muted-foreground text-center">
                    New users will be guided to create an account
                  </p>
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="email">
              <Card>
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg">Email Login</CardTitle>
                  <CardDescription className="text-sm">
                    Sign in with a one-time password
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
                      className="w-full h-11 text-sm font-semibold"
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
                            className="text-primary underline font-medium"
                            onClick={() => { setOtpSent(false); setOtp(""); }}
                          >
                            Change email
                          </button>
                        </p>
                      </div>
                      <Button
                        onClick={verifyOtp}
                        disabled={isVerifying}
                        className="w-full h-11 text-sm font-semibold"
                        data-testid="button-verify-otp"
                      >
                        {isVerifying && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
                        {isVerifying ? "Verifying..." : "Verify & Login"}
                      </Button>
                    </>
                  )}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
