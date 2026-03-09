import { useState } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { apiRequest } from "@/lib/queryClient";
import { Zap, Loader2, User, CheckCircle } from "lucide-react";

const COUNTRY_CODES = [
  { code: "+1", country: "US", name: "United States" },
  { code: "+44", country: "GB", name: "United Kingdom" },
  { code: "+91", country: "IN", name: "India" },
  { code: "+61", country: "AU", name: "Australia" },
  { code: "+49", country: "DE", name: "Germany" },
  { code: "+33", country: "FR", name: "France" },
  { code: "+81", country: "JP", name: "Japan" },
  { code: "+86", country: "CN", name: "China" },
  { code: "+55", country: "BR", name: "Brazil" },
  { code: "+7", country: "RU", name: "Russia" },
  { code: "+971", country: "AE", name: "UAE" },
  { code: "+966", country: "SA", name: "Saudi Arabia" },
  { code: "+65", country: "SG", name: "Singapore" },
  { code: "+60", country: "MY", name: "Malaysia" },
  { code: "+234", country: "NG", name: "Nigeria" },
  { code: "+254", country: "KE", name: "Kenya" },
  { code: "+27", country: "ZA", name: "South Africa" },
  { code: "+52", country: "MX", name: "Mexico" },
  { code: "+34", country: "ES", name: "Spain" },
  { code: "+39", country: "IT", name: "Italy" },
];

export default function ProfileSetupPage() {
  const [, navigate] = useLocation();
  const { user, setUser, refreshUser } = useAuth();
  const { toast } = useToast();

  const [name, setName] = useState(user?.name || "");
  const [email, setEmail] = useState(user?.email || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [countryCode, setCountryCode] = useState(user?.countryCode || "+1");
  const [isSaving, setIsSaving] = useState(false);

  const handleSave = async () => {
    if (!name.trim()) {
      toast({ title: "Name is required", variant: "destructive" });
      return;
    }
    if (!email.trim() && !phone.trim()) {
      toast({ title: "Email or phone number is required", variant: "destructive" });
      return;
    }

    setIsSaving(true);
    try {
      const res = await apiRequest("PUT", "/api/users/me", {
        name: name.trim(),
        email: email.trim() || undefined,
        phone: phone.trim() || undefined,
        countryCode,
      });
      const updatedUser = await res.json();
      setUser(updatedUser);
      toast({ title: "Profile saved!", description: "Welcome to LottoChain" });
      navigate("/dashboard");
    } catch (err: any) {
      toast({ title: "Failed to save profile", description: err.message, variant: "destructive" });
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <div className="bg-gradient-to-br from-violet-900 via-purple-800 to-indigo-950 px-6 pt-10 pb-8 md:hidden relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute -top-10 -left-10 w-40 h-40 rounded-full bg-violet-500 blur-3xl" />
        </div>
        <div className="relative">
          <div className="flex items-center gap-2.5 mb-5">
            <div className="w-9 h-9 rounded-xl bg-white/20 flex items-center justify-center backdrop-blur-sm">
              <Zap className="w-4.5 h-4.5 text-white" />
            </div>
            <span className="text-lg font-bold text-white tracking-tight">LottoChain</span>
          </div>
          <h1 className="text-2xl font-bold text-white">Set Up Profile</h1>
          <p className="text-white/60 text-sm mt-1">Complete your account to get started</p>
        </div>
      </div>

      <div className="flex-1 flex items-start md:items-center justify-center px-5 py-6 md:p-8">
        <div className="w-full max-w-lg">
          <div className="hidden md:block mb-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-violet-600 to-purple-700 flex items-center justify-center">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <span className="text-2xl font-bold">LottoChain</span>
            </div>
            <h2 className="text-3xl font-bold">Set up your profile</h2>
            <p className="text-muted-foreground mt-1">
              Tell us about yourself to complete your account
            </p>
          </div>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base">Personal Information</CardTitle>
              <CardDescription className="text-xs">
                Used for account identification and notifications
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label className="text-sm">Full Name *</Label>
                <Input
                  placeholder="John Doe"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="h-10"
                  data-testid="input-name"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Email Address</Label>
                <Input
                  type="email"
                  placeholder="john@example.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="h-10"
                  data-testid="input-profile-email"
                />
              </div>

              <div className="space-y-2">
                <Label className="text-sm">Phone Number</Label>
                <div className="flex gap-2">
                  <Select value={countryCode} onValueChange={setCountryCode}>
                    <SelectTrigger className="w-28 shrink-0 h-10" data-testid="select-country-code">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {COUNTRY_CODES.map((c) => (
                        <SelectItem key={c.code + c.country} value={c.code}>
                          {c.country} {c.code}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <Input
                    placeholder="Phone number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    className="h-10"
                    data-testid="input-phone"
                  />
                </div>
                <p className="text-xs text-muted-foreground">
                  Either email or phone is required
                </p>
              </div>

              {user?.userId && (
                <div className="p-3 bg-muted/40 rounded-xl flex items-center gap-3">
                  <CheckCircle className="w-5 h-5 text-emerald-500 shrink-0" />
                  <div>
                    <p className="text-[11px] text-muted-foreground">Your User ID</p>
                    <p className="font-mono font-bold text-foreground">{user.userId}</p>
                  </div>
                </div>
              )}

              <Button
                onClick={handleSave}
                disabled={isSaving}
                className="w-full h-11 font-semibold"
                data-testid="button-save-profile"
              >
                {isSaving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : null}
                {isSaving ? "Saving..." : "Complete Setup"}
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
