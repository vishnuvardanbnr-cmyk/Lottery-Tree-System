import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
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
  { code: "+1", name: "US +1" }, { code: "+44", name: "GB +44" },
  { code: "+91", name: "IN +91" }, { code: "+61", name: "AU +61" },
  { code: "+49", name: "DE +49" }, { code: "+33", name: "FR +33" },
  { code: "+81", name: "JP +81" }, { code: "+86", name: "CN +86" },
  { code: "+55", name: "BR +55" }, { code: "+7", name: "RU +7" },
  { code: "+971", name: "AE +971" }, { code: "+966", name: "SA +966" },
  { code: "+65", name: "SG +65" }, { code: "+60", name: "MY +60" },
  { code: "+234", name: "NG +234" }, { code: "+254", name: "KE +254" },
];

export default function ProfilePage() {
  const { user, setUser, logout } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [countryCode, setCountryCode] = useState(user?.countryCode || "+1");
  const [isSaving, setIsSaving] = useState(false);

  const initials = user?.name
    ? user.name.split(" ").map((n) => n[0]).join("").slice(0, 2).toUpperCase()
    : "LC";

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const res = await apiRequest("PUT", "/api/users/me", {
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        countryCode,
      });
      const updated = await res.json();
      setUser(updated);
      toast({ title: "Profile updated successfully" });
    } catch (err: any) {
      toast({ title: "Failed to update", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  const copy = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    toast({ title: `${label} copied!` });
  };

  return (
    <div className="px-4 py-5 md:p-6 space-y-5 max-w-3xl mx-auto">
      <Card className="overflow-hidden">
        <div className="bg-gradient-to-r from-violet-900 via-purple-800 to-indigo-950 h-20 md:h-24 relative">
          <div className="absolute inset-0 opacity-10">
            <div className="absolute -top-10 right-10 w-32 h-32 rounded-full bg-violet-500 blur-2xl" />
          </div>
        </div>
        <CardContent className="p-4 md:p-6 -mt-8 relative">
          <div className="flex items-end gap-4 mb-4">
            <Avatar className="w-16 h-16 border-4 border-background shadow-lg">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0 pb-1">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-lg font-bold truncate">{user?.name || "Anonymous"}</h2>
                {user?.isAdmin && <Badge variant="default" className="text-[10px]">Admin</Badge>}
              </div>
              <p className="text-muted-foreground text-xs truncate">{user?.email || "No email"}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="bg-muted/40 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">User ID</p>
              <div className="flex items-center gap-1 mt-1">
                <p className="font-mono font-bold text-sm">{user?.userId}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6"
                  onClick={() => copy(user?.userId || "", "User ID")}
                  data-testid="button-copy-userid"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
            <div className="bg-muted/40 rounded-xl p-3">
              <p className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Referral</p>
              <div className="flex items-center gap-1 mt-1">
                <p className="font-mono font-bold text-sm">{user?.referralCode}</p>
                <Button
                  variant="ghost"
                  size="icon"
                  className="w-6 h-6"
                  onClick={() => copy(user?.referralCode || "", "Referral code")}
                  data-testid="button-copy-referral-profile"
                >
                  <Copy className="w-3 h-3" />
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {user?.walletAddress && (
        <Card>
          <CardContent className="p-3.5">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-3.5 h-3.5 text-muted-foreground" />
              <p className="text-[11px] text-muted-foreground font-medium">Connected Wallet</p>
            </div>
            <p className="font-mono text-xs break-all text-foreground/80">{user.walletAddress}</p>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="px-4 py-3 md:px-6 md:py-4">
          <CardTitle className="text-sm font-semibold">Edit Information</CardTitle>
          <CardDescription className="text-xs">Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="px-4 pb-4 md:px-6 md:pb-6 space-y-4">
          <div className="space-y-2">
            <Label className="text-sm">Full Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              className="h-10"
              data-testid="input-profile-name"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Email Address</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              className="h-10"
              data-testid="input-profile-email-edit"
            />
          </div>

          <div className="space-y-2">
            <Label className="text-sm">Phone Number</Label>
            <div className="flex gap-2">
              <Select value={countryCode} onValueChange={setCountryCode}>
                <SelectTrigger className="w-28 shrink-0 h-10" data-testid="select-country-code-profile">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {COUNTRY_CODES.map((c) => (
                    <SelectItem key={c.code} value={c.code}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Input
                value={phone}
                onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                placeholder="Phone number"
                className="h-10"
                data-testid="input-profile-phone"
              />
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            className="w-full h-10"
            data-testid="button-save-profile-edit"
          >
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>

      <Button
        variant="outline"
        className="w-full h-10 text-destructive hover:text-destructive"
        onClick={logout}
        data-testid="button-logout-profile"
      >
        <LogOut className="w-4 h-4 mr-2" />
        Sign Out
      </Button>
    </div>
  );
}
