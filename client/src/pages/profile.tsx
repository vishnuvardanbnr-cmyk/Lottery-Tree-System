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
import { Loader2, User, Shield, Copy, Wallet } from "lucide-react";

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
  const { user, setUser } = useAuth();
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
    <div className="p-6 space-y-6 max-w-3xl mx-auto">
      <div>
        <h1 className="text-2xl font-bold">Profile</h1>
        <p className="text-muted-foreground">Manage your account information</p>
      </div>

      {/* Profile Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex items-center gap-5">
            <Avatar className="w-16 h-16">
              <AvatarFallback className="bg-primary text-primary-foreground text-xl font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 flex-wrap">
                <h2 className="text-xl font-bold">{user?.name || "Anonymous"}</h2>
                {user?.isAdmin && <Badge variant="default">Admin</Badge>}
                <Badge variant={user?.status === "active" ? "default" : "secondary"}>
                  {user?.status}
                </Badge>
              </div>
              <p className="text-muted-foreground text-sm">{user?.email || "No email"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Account Info */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">User ID</p>
            <div className="flex items-center gap-2">
              <p className="font-mono font-bold text-lg">{user?.userId}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => copy(user?.userId || "", "User ID")}
                data-testid="button-copy-userid"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Referral Code</p>
            <div className="flex items-center gap-2">
              <p className="font-mono font-bold text-lg">{user?.referralCode}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => copy(user?.referralCode || "", "Referral code")}
                data-testid="button-copy-referral-profile"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>

      {user?.walletAddress && (
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-2 mb-1">
              <Wallet className="w-4 h-4 text-muted-foreground" />
              <p className="text-xs text-muted-foreground">Connected Wallet</p>
            </div>
            <div className="flex items-center gap-2">
              <p className="font-mono text-sm break-all">{user.walletAddress}</p>
              <Button
                variant="ghost"
                size="icon"
                onClick={() => copy(user.walletAddress || "", "Wallet address")}
                className="shrink-0"
              >
                <Copy className="w-3 h-3" />
              </Button>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Edit Form */}
      <Card>
        <CardHeader>
          <CardTitle>Edit Information</CardTitle>
          <CardDescription>Update your personal details</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label>Full Name</Label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Your full name"
              data-testid="input-profile-name"
            />
          </div>

          <div className="space-y-2">
            <Label>Email Address</Label>
            <Input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="your@email.com"
              data-testid="input-profile-email-edit"
            />
          </div>

          <div className="space-y-2">
            <Label>Phone Number</Label>
            <div className="flex gap-2">
              <Select value={countryCode} onValueChange={setCountryCode}>
                <SelectTrigger className="w-32 shrink-0" data-testid="select-country-code-profile">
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
                data-testid="input-profile-phone"
              />
            </div>
          </div>

          <Button
            onClick={handleSave}
            disabled={isSaving}
            data-testid="button-save-profile-edit"
          >
            {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
            {isSaving ? "Saving..." : "Save Changes"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
