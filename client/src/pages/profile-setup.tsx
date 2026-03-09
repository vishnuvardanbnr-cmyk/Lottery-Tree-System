import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Loader2, CheckCircle, Shield } from "lucide-react";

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
      navigate("/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to save profile", description: err.message, variant: "destructive" });
    } finally { setIsSaving(false); }
  };

  return (
    <div className="min-h-screen relative overflow-hidden flex items-center justify-center" style={{ background: 'linear-gradient(160deg, #fef2f2 0%, #fff7ed 50%, #f8fafc 100%)' }}>
      <div className="absolute inset-0">
        <div className="absolute top-[-20%] left-[-10%] w-[50%] h-[50%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(220,38,38,0.08) 0%, transparent 60%)' }} />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] rounded-full" style={{ background: 'radial-gradient(circle, rgba(245,158,11,0.06) 0%, transparent 60%)' }} />
      </div>

      <div className="relative z-10 w-full max-w-[440px] px-6 py-12">
        <div className="flex flex-col items-center mb-10">
          <div className="w-14 h-14 rounded-2xl flex items-center justify-center shadow-xl mb-4" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
            <Zap className="w-7 h-7 text-amber-300" />
          </div>
          <h1 className="text-2xl font-black text-gray-900 tracking-tight">Complete Your Profile</h1>
          <p className="text-gray-400 text-sm mt-1">Tell us about yourself to get started</p>
        </div>

        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 overflow-hidden">
          <div className="p-6">
            <div className="space-y-4">
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Full Name *</Label>
                <Input placeholder="John Doe" value={name} onChange={(e) => setName(e.target.value)} className="h-12 rounded-xl bg-gray-50 border-gray-200" data-testid="input-name" />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Email Address</Label>
                <Input type="email" placeholder="john@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="h-12 rounded-xl bg-gray-50 border-gray-200" data-testid="input-profile-email" />
              </div>
              <div className="space-y-2">
                <Label className="text-[11px] font-bold text-gray-400 uppercase tracking-widest">Phone Number</Label>
                <div className="flex gap-2">
                  <Select value={countryCode} onValueChange={setCountryCode}>
                    <SelectTrigger className="w-28 shrink-0 h-12 rounded-xl bg-gray-50 border-gray-200" data-testid="select-country-code"><SelectValue /></SelectTrigger>
                    <SelectContent>{COUNTRY_CODES.map((c) => <SelectItem key={c.code + c.country} value={c.code}>{c.country} {c.code}</SelectItem>)}</SelectContent>
                  </Select>
                  <Input placeholder="Phone number" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="h-12 rounded-xl bg-gray-50 border-gray-200" data-testid="input-phone" />
                </div>
                <p className="text-[11px] text-gray-400">Either email or phone is required</p>
              </div>

              {user?.userId && (
                <div className="p-3.5 rounded-xl flex items-center gap-3 bg-emerald-50 border border-emerald-100">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  <div>
                    <p className="text-[10px] text-emerald-600 font-bold uppercase tracking-wider">Your User ID</p>
                    <p className="font-mono font-black text-gray-900">{user.userId}</p>
                  </div>
                </div>
              )}

              <Button onClick={handleSave} disabled={isSaving} className="w-full h-12 rounded-xl font-bold text-sm text-white transition-all active:scale-[0.98]" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4)' }} data-testid="button-save-profile">
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}{isSaving ? "Saving..." : "Complete Setup"}
              </Button>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-center gap-1.5 mt-8">
          <Shield className="w-3 h-3 text-gray-300" /><p className="text-gray-300 text-[11px] font-medium">Secured by blockchain technology</p>
        </div>
      </div>
    </div>
  );
}
