import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Copy, Wallet, LogOut } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+1", name: "US +1" }, { code: "+44", name: "GB +44" }, { code: "+91", name: "IN +91" }, { code: "+61", name: "AU +61" },
  { code: "+49", name: "DE +49" }, { code: "+33", name: "FR +33" }, { code: "+81", name: "JP +81" }, { code: "+86", name: "CN +86" },
  { code: "+55", name: "BR +55" }, { code: "+7", name: "RU +7" }, { code: "+971", name: "AE +971" }, { code: "+966", name: "SA +966" },
  { code: "+65", name: "SG +65" }, { code: "+60", name: "MY +60" }, { code: "+234", name: "NG +234" }, { code: "+254", name: "KE +254" },
];

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [countryCode, setCountryCode] = useState(user?.countryCode || "+1");
  const [isSaving, setIsSaving] = useState(false);

  const initials = user?.name ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase() : "LC";

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await apiRequest("PUT", "/api/users/me", { name: name.trim(), email: email.trim() || undefined, phone: phone.trim() || undefined, countryCode });
      const updated = await res.json();
      setUser(updated);
      toast({ title: "Profile updated successfully" });
    } catch (err: any) {
      toast({ title: "Failed to update", description: err.message, variant: "destructive" });
    } finally { setIsSaving(false); }
  };

  const copy = (text: string, label: string) => { navigator.clipboard.writeText(text); toast({ title: `${label} copied!` }); };

  return (
    <div className="px-4 py-6 md:p-6 space-y-5 max-w-3xl mx-auto">
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="h-24 md:h-28 relative hero-gradient overflow-hidden" />
        <div className="p-5 -mt-10 relative">
          <div className="flex items-end gap-4 mb-5">
            <Avatar className="w-16 h-16 border-4 border-background" style={{ boxShadow: '0 4px 16px rgba(0,0,0,0.4)' }}>
              <AvatarFallback className="text-xl font-black" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', color: '#fff' }}>
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-black truncate">{user?.name || "Anonymous"}</h2>
                {user?.isAdmin && <Badge variant="default" className="text-[9px] font-bold">Admin</Badge>}
              </div>
              <p className="text-white/30 text-xs truncate">{user?.email || "No email"}</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-xl p-3.5" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <p className="text-[9px] text-white/25 uppercase tracking-widest font-bold">User ID</p>
              <div className="flex items-center gap-1 mt-1.5">
                <p className="font-mono font-black text-sm">{user?.userId}</p>
                <button className="w-6 h-6 rounded-md flex items-center justify-center text-white/30 hover:text-white/60 transition-colors" onClick={() => copy(user?.userId || "", "User ID")} data-testid="button-copy-userid"><Copy className="w-3 h-3" /></button>
              </div>
            </div>
            <div className="rounded-xl p-3.5" style={{ background: 'rgba(255,255,255,0.025)', border: '1px solid rgba(255,255,255,0.04)' }}>
              <p className="text-[9px] text-white/25 uppercase tracking-widest font-bold">Referral</p>
              <div className="flex items-center gap-1 mt-1.5">
                <p className="font-mono font-black text-sm">{user?.referralCode}</p>
                <button className="w-6 h-6 rounded-md flex items-center justify-center text-white/30 hover:text-white/60 transition-colors" onClick={() => copy(user?.referralCode || "", "Referral code")} data-testid="button-copy-referral-profile"><Copy className="w-3 h-3" /></button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {user?.walletAddress && (
        <div className="rounded-2xl p-4" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
          <div className="flex items-center gap-2 mb-1"><Wallet className="w-3.5 h-3.5 text-white/25" /><p className="text-[10px] text-white/25 font-bold uppercase tracking-wider">Connected Wallet</p></div>
          <p className="font-mono text-xs break-all text-white/50">{user.walletAddress}</p>
        </div>
      )}

      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(255,255,255,0.04)' }}>
        <div className="px-5 py-4" style={{ borderBottom: '1px solid rgba(255,255,255,0.04)' }}>
          <h3 className="text-sm font-bold">Edit Information</h3>
          <p className="text-xs text-white/25 mt-0.5">Update your personal details</p>
        </div>
        <div className="p-5 space-y-4">
          <div className="space-y-2">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-white/30">Full Name</Label>
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="h-11 rounded-xl" data-testid="input-profile-name" />
          </div>
          <div className="space-y-2">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-white/30">Email Address</Label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="h-11 rounded-xl" data-testid="input-profile-email-edit" />
          </div>
          <div className="space-y-2">
            <Label className="text-[11px] font-bold uppercase tracking-wider text-white/30">Phone Number</Label>
            <div className="flex gap-2">
              <Select value={countryCode} onValueChange={setCountryCode}>
                <SelectTrigger className="w-28 shrink-0 h-11 rounded-xl" data-testid="select-country-code-profile"><SelectValue /></SelectTrigger>
                <SelectContent>{COUNTRY_CODES.map((c) => <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>)}</SelectContent>
              </Select>
              <Input value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} placeholder="Phone number" className="h-11 rounded-xl" data-testid="input-profile-phone" />
            </div>
          </div>
          <button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full h-11 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2 active:scale-[0.98] transition-all disabled:opacity-50"
            style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4), inset 0 1px 0 rgba(255,255,255,0.1)' }}
            data-testid="button-save-profile-edit"
          >
            {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : null}{isSaving ? "Saving..." : "Save Changes"}
          </button>
        </div>
      </div>

      <button
        onClick={logout}
        className="w-full h-11 rounded-xl font-bold text-sm text-red-400 flex items-center justify-center gap-2 transition-all active:scale-[0.98]"
        style={{ background: 'rgba(185,28,28,0.08)', border: '1px solid rgba(185,28,28,0.15)' }}
        data-testid="button-logout-profile"
      >
        <LogOut className="w-4 h-4" />Sign Out
      </button>
    </div>
  );
}
