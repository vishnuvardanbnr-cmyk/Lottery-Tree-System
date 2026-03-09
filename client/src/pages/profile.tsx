import { useState } from "react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Loader2, Copy, Wallet, LogOut, Mail, Phone, User, Shield, Hash, Share2, Calendar, CheckCircle2, Save } from "lucide-react";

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

  const joinDate = user?.createdAt ? new Date(user.createdAt).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : null;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="hero-gradient px-5 pt-7 pb-16 md:px-8 md:pt-9 md:pb-20 md:mx-6 md:mt-6 md:rounded-2xl relative overflow-hidden">
        <div className="relative z-10">
          <p className="text-white/60 text-[11px] font-semibold uppercase tracking-widest">My Account</p>
          <h1 className="text-2xl md:text-3xl font-black text-white mt-1 tracking-tight">Profile</h1>
        </div>
      </div>

      <div className="px-4 md:px-6 -mt-10 relative z-10 space-y-5 pb-8">
        <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
          <div className="p-5 md:p-7">
            <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
              <div className="relative">
                <Avatar className="w-20 h-20 md:w-24 md:h-24 border-4 border-white shadow-xl ring-2 ring-primary/10">
                  <AvatarFallback className="text-2xl md:text-3xl font-black" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', color: '#fff' }}>
                    {initials}
                  </AvatarFallback>
                </Avatar>
                <div className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-emerald-500 border-[3px] border-white flex items-center justify-center">
                  <CheckCircle2 className="w-3.5 h-3.5 text-white" />
                </div>
              </div>

              <div className="flex-1 min-w-0 text-center sm:text-left">
                <div className="flex items-center gap-2.5 justify-center sm:justify-start flex-wrap">
                  <h2 className="text-xl md:text-2xl font-black text-foreground">{user?.name || "Anonymous"}</h2>
                  {user?.isAdmin && (
                    <Badge className="text-[9px] font-bold gap-1 px-2.5 py-0.5" style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)' }}>
                      <Shield className="w-2.5 h-2.5" />Admin
                    </Badge>
                  )}
                </div>
                <p className="text-muted-foreground text-sm mt-0.5">{user?.email || "No email added"}</p>
                {joinDate && (
                  <div className="flex items-center gap-1.5 justify-center sm:justify-start mt-2 text-muted-foreground">
                    <Calendar className="w-3 h-3" />
                    <span className="text-[11px] font-medium">Joined {joinDate}</span>
                  </div>
                )}

                <div className="flex items-center gap-2 justify-center sm:justify-start mt-4 flex-wrap">
                  <Badge variant="secondary" className="text-xs font-semibold gap-1 px-3 py-1 rounded-lg">
                    <span className="text-muted-foreground">Status:</span>
                    <span className="text-emerald-600 capitalize">{user?.status || "active"}</span>
                  </Badge>
                  <Badge variant="secondary" className="text-xs font-semibold gap-1 px-3 py-1 rounded-lg">
                    <Wallet className="w-3 h-3 text-muted-foreground" />
                    <span className="font-black">{parseFloat(user?.walletBalance || "0").toFixed(2)}</span>
                    <span className="text-muted-foreground">USDT</span>
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          <div className="border-t border-border">
            <div className="grid grid-cols-1 sm:grid-cols-2 divide-y sm:divide-y-0 sm:divide-x divide-border">
              <div className="p-4 md:p-5 flex items-center gap-3.5 group">
                <div className="w-10 h-10 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center shrink-0">
                  <Hash className="w-4 h-4 text-primary/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">User ID</p>
                  <p className="font-mono font-black text-sm text-foreground mt-0.5 truncate">{user?.userId}</p>
                </div>
                <button
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-primary hover:bg-primary/5 transition-all"
                  onClick={() => copy(user?.userId || "", "User ID")}
                  data-testid="button-copy-userid"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="p-4 md:p-5 flex items-center gap-3.5 group">
                <div className="w-10 h-10 rounded-xl bg-amber-500/5 border border-amber-500/10 flex items-center justify-center shrink-0">
                  <Share2 className="w-4 h-4 text-amber-600/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Referral Code</p>
                  <p className="font-mono font-black text-sm text-foreground mt-0.5 truncate">{user?.referralCode}</p>
                </div>
                <button
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-amber-600 hover:bg-amber-50 transition-all"
                  onClick={() => copy(user?.referralCode || "", "Referral code")}
                  data-testid="button-copy-referral-profile"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          {user?.walletAddress && (
            <div className="border-t border-border">
              <div className="p-4 md:p-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-blue-500/5 border border-blue-500/10 flex items-center justify-center shrink-0">
                  <Wallet className="w-4 h-4 text-blue-600/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Deposit Address</p>
                  <p className="font-mono text-xs text-foreground/70 mt-0.5 break-all">{user.walletAddress}</p>
                </div>
                <button
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-muted-foreground hover:text-blue-600 hover:bg-blue-50 transition-all shrink-0"
                  onClick={() => copy(user.walletAddress || "", "Wallet address")}
                  data-testid="button-copy-wallet"
                >
                  <Copy className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          )}

          {user?.referredBy && (
            <div className="border-t border-border">
              <div className="p-4 md:p-5 flex items-center gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-purple-500/5 border border-purple-500/10 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-purple-600/70" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-[10px] text-muted-foreground font-bold uppercase tracking-widest">Referred By</p>
                  <p className="font-mono font-semibold text-sm text-foreground/70 mt-0.5">{user.referredBy}</p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 md:px-7 md:py-5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-primary/5 border border-primary/10 flex items-center justify-center">
              <User className="w-4 h-4 text-primary/70" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Personal Information</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Update your account details</p>
            </div>
          </div>
          <div className="p-5 md:p-7 space-y-5">
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <User className="w-3 h-3" />Full Name
              </Label>
              <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Your full name" className="h-11 rounded-xl" data-testid="input-profile-name" />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Mail className="w-3 h-3" />Email Address
              </Label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="h-11 rounded-xl" data-testid="input-profile-email-edit" />
            </div>
            <div className="space-y-2">
              <Label className="text-[11px] font-bold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5">
                <Phone className="w-3 h-3" />Phone Number
              </Label>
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
              className="w-full h-12 rounded-xl font-bold text-sm text-white flex items-center justify-center gap-2.5 active:scale-[0.98] transition-all disabled:opacity-50"
              style={{ background: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)', boxShadow: '0 6px 20px -6px rgba(185,28,28,0.4)' }}
              data-testid="button-save-profile-edit"
            >
              {isSaving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              {isSaving ? "Saving Changes..." : "Save Changes"}
            </button>
          </div>
        </div>

        <div className="bg-white rounded-2xl border border-border/60 shadow-sm overflow-hidden">
          <div className="px-5 py-4 md:px-7 md:py-5 border-b border-border flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-red-50 border border-red-100 flex items-center justify-center">
              <LogOut className="w-4 h-4 text-red-500" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-foreground">Sign Out</h3>
              <p className="text-xs text-muted-foreground mt-0.5">Log out of your account on this device</p>
            </div>
          </div>
          <div className="p-5 md:p-7">
            <button
              onClick={logout}
              className="w-full h-12 rounded-xl font-bold text-sm text-red-600 bg-red-50 border border-red-200 flex items-center justify-center gap-2.5 transition-all active:scale-[0.98] hover:bg-red-100 hover:border-red-300"
              data-testid="button-logout-profile"
            >
              <LogOut className="w-4 h-4" />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
