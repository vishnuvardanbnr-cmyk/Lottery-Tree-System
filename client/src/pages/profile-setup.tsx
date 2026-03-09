import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Loader2, CheckCircle, Lock } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+1", country: "US", name: "United States" }, { code: "+44", country: "GB", name: "United Kingdom" },
  { code: "+91", country: "IN", name: "India" }, { code: "+61", country: "AU", name: "Australia" },
  { code: "+49", country: "DE", name: "Germany" }, { code: "+33", country: "FR", name: "France" },
  { code: "+81", country: "JP", name: "Japan" }, { code: "+86", country: "CN", name: "China" },
  { code: "+55", country: "BR", name: "Brazil" }, { code: "+7", country: "RU", name: "Russia" },
  { code: "+971", country: "AE", name: "UAE" }, { code: "+966", country: "SA", name: "Saudi Arabia" },
  { code: "+65", country: "SG", name: "Singapore" }, { code: "+60", country: "MY", name: "Malaysia" },
  { code: "+234", country: "NG", name: "Nigeria" }, { code: "+254", country: "KE", name: "Kenya" },
  { code: "+27", country: "ZA", name: "South Africa" }, { code: "+52", country: "MX", name: "Mexico" },
  { code: "+34", country: "ES", name: "Spain" }, { code: "+39", country: "IT", name: "Italy" },
];

export default function ProfileSetupPage() {
  const [, navigate] = useLocation();
  const { user, setUser } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [countryCode, setCountryCode] = useState(user?.countryCode || "+1");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) { toast({ title: "Name is required", variant: "destructive" }); return; }
    if (!email.trim() && !phone.trim()) { toast({ title: "Email or phone number is required", variant: "destructive" }); return; }
    setIsSaving(true);
    try {
      const res = await apiRequest("PUT", "/api/users/me", { name: name.trim(), email: email.trim() || undefined, phone: phone.trim() || undefined, countryCode });
      const updatedUser = await res.json();
      setUser(updatedUser);
      toast({ title: "Profile saved!", description: "Welcome to LottoChain" });
      navigate("/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to save profile", description: err.message, variant: "destructive" });
    } finally { setIsSaving(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center">
      <div className="absolute inset-0 bg-[#1a0505]" />
      <div className="absolute inset-0 bg-gradient-to-br from-red-800/90 via-red-900/70 to-transparent" />
      <div className="absolute top-0 left-0 w-[60%] h-[60%] bg-gradient-to-br from-red-600/40 via-red-700/20 to-transparent rounded-full blur-[80px] -translate-x-1/4 -translate-y-1/4" />
      <div className="absolute bottom-0 right-0 w-[50%] h-[50%] bg-gradient-to-tl from-orange-600/15 via-red-800/10 to-transparent rounded-full blur-[60px] translate-x-1/4 translate-y-1/4" />

      <div className="relative z-10 w-full max-w-[440px] px-6 py-12">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl mb-4 border border-red-400/20" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
            <Zap className="w-7 h-7 text-amber-300 drop-shadow-sm" />
          </div>
          <h1 className="text-2xl font-extrabold text-white tracking-tight">Complete Your Profile</h1>
          <p className="text-white/30 text-sm mt-1">Tell us about yourself to get started</p>
        </div>

        <div className="rounded-3xl overflow-hidden" style={{ background: 'linear-gradient(145deg, rgba(255,255,255,0.06) 0%, rgba(255,255,255,0.02) 100%)', boxShadow: '0 25px 60px -12px rgba(0,0,0,0.5), 0 0 0 1px rgba(255,255,255,0.05), inset 0 1px 0 rgba(255,255,255,0.06)' }}>
          <div className="p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-white/50 uppercase tracking-widest">Full Name *</Label>
                <Input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl bg-white/[0.05] border-white/[0.07] text-white placeholder:text-white/20 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20" data-testid="input-name" />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-white/50 uppercase tracking-widest">Email Address</Label>
                <Input type="email" placeholder="john@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-white/[0.05] border-white/[0.07] text-white placeholder:text-white/20 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20" data-testid="input-profile-email" />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-white/50 uppercase tracking-widest">Phone Number</Label>
                <div className="flex gap-2">
                  <Select value={countryCode} onValueChange={setCountryCode}>
                    <SelectTrigger className="w-28 shrink-0 h-12 rounded-xl bg-white/[0.05] border-white/[0.07] text-white" data-testid="select-country-code"><SelectValue /></SelectTrigger>
                    <SelectContent>{COUNTRY_CODES.map((c) => <SelectItem key={c.code + c.country} value={c.code}>{c.country} {c.code}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="h-12 rounded-xl bg-white/[0.05] border-white/[0.07] text-white placeholder:text-white/20 focus:border-red-500/40 focus:ring-1 focus:ring-red-500/20" data-testid="input-phone" />
                </div>
                <p className="text-[11px] text-white/25">Either email or phone is required</p>
              </div>

              {user?.userId && (
                <div className="p-3.5 rounded-xl flex items-center gap-3 border border-emerald-500/15" style={{ background: 'rgba(16, 185, 129, 0.06)' }}>
                  <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
                  <div>
                    <p className="text-[10px] text-white/35 font-bold uppercase tracking-wider">Your User ID</p>
                    <p className="font-mono font-extrabold text-white">{user.userId}</p>
                  </div>
                </div>
              )}

              <Button onClick={handleSave} disabled={isSaving} className="w-full h-12 rounded-xl font-bold text-sm transition-all active:scale-[0.98]" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 8px 24px -4px rgba(185, 28, 28, 0.5), inset 0 1px 0 rgba(255,255,255,0.1)' }} data-testid="button-save-profile">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}{isSaving ? "Saving..." : "Complete Setup"}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-8">
          <Lock className="w-3 h-3 text-white/15" /><p className="text-white/15 text-[11px] font-medium">Secured by blockchain technology</p>
        </div>
      </div>
    </div>
  );
}
