import { useState, useEffect } from "react";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { useLanguage } from "@/contexts/LanguageContext";
import { User as UserIcon, Phone, Edit2, Save, X, Copy } from "lucide-react";

interface ProfileDialogProps {
  user: User | null;
  children: React.ReactNode;
}

interface ProfileData {
  full_name: string;
  phone: string | null;
}

const ProfileDialog = ({ user, children }: ProfileDialogProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    phone: null,
  });
  const [editedProfile, setEditedProfile] = useState<ProfileData>({
    full_name: "",
    phone: null,
  });

  useEffect(() => {
    if (open && user) {
      fetchProfile();
    }
  }, [open, user]);

  const fetchProfile = async () => {
    if (!user) return;

    try {
      const { data, error } = await supabase
        .from("profiles")
        .select("full_name, phone")
        .eq("id", user.id)
        .maybeSingle();

      if (error) throw error;

      const profileData = {
        full_name: data?.full_name || user.user_metadata?.full_name || "",
        phone: data?.phone || user.phone || null,
      };

      setProfile(profileData);
      setEditedProfile(profileData);
    } catch (error: any) {
      console.error("Error fetching profile:", error);
    }
  };

  const handleSave = async () => {
    if (!user) return;

    if (!editedProfile.full_name.trim()) {
      toast({
        title: t("error"),
        description: t("nameRequired") || "Name is required",
        variant: "destructive",
      });
      return;
    }

    setLoading(true);

    try {
      const { error: profileError } = await supabase
        .from("profiles")
        .upsert({
          id: user.id,
          full_name: editedProfile.full_name,
          phone: editedProfile.phone,
        });

      if (profileError) throw profileError;

      await supabase.auth.updateUser({
        data: { full_name: editedProfile.full_name },
      });

      setProfile(editedProfile);
      setIsEditing(false);
      toast({
        title: t("success") || "Success",
        description: t("profileUpdated") || "Profile updated successfully",
      });
    } catch (error: any) {
      toast({
        title: t("error"),
        description: error.message,
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setEditedProfile(profile);
    setIsEditing(false);
  };

  const copyUserId = () => {
    if (user?.id) {
      navigator.clipboard.writeText(user.id);
      toast({
        title: t("copied") || "Copied",
        description: t("userIdCopied") || "User ID copied to clipboard",
      });
    }
  };

  const formatUserId = (id: string) => {
    return `${id.slice(0, 8)}...${id.slice(-4)}`;
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <UserIcon className="w-5 h-5" />
            {t("myProfile") || "My Profile"}
          </DialogTitle>
          <DialogDescription>
            {t("viewEditProfile") || "View and edit your profile information"}
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 py-4">
          {/* Profile Avatar */}
          <div className="flex justify-center">
            <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-lg">
              {(profile.full_name?.[0] || "U").toUpperCase()}
            </div>
          </div>

          {/* User ID */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-sm">
              {t("userId") || "User ID"}
            </Label>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <code className="text-sm flex-1 font-mono">
                {user?.id ? formatUserId(user.id) : "N/A"}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={copyUserId}
              >
                <Copy className="w-4 h-4" />
              </Button>
            </div>
          </div>

          {/* Full Name */}
          <div className="space-y-2">
            <Label htmlFor="profile-name">
              {t("fullName")}
            </Label>
            {isEditing ? (
              <div className="relative">
                <UserIcon className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="profile-name"
                  value={editedProfile.full_name}
                  onChange={(e) =>
                    setEditedProfile({ ...editedProfile, full_name: e.target.value })
                  }
                  className="pl-10"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                <UserIcon className="w-4 h-4 text-muted-foreground" />
                <span>{profile.full_name || "-"}</span>
              </div>
            )}
          </div>

          {/* Phone Number */}
          <div className="space-y-2">
            <Label htmlFor="profile-phone">
              {t("phoneNumber")}
            </Label>
            {isEditing ? (
              <div className="relative">
                <Phone className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  id="profile-phone"
                  value={editedProfile.phone || ""}
                  onChange={(e) =>
                    setEditedProfile({ ...editedProfile, phone: e.target.value })
                  }
                  className="pl-10"
                />
              </div>
            ) : (
              <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
                <Phone className="w-4 h-4 text-muted-foreground" />
                <span>{profile.phone || user?.phone || "-"}</span>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-2 pt-2">
            {isEditing ? (
              <>
                <Button
                  onClick={handleSave}
                  disabled={loading}
                  className="flex-1 gap-2"
                >
                  <Save className="w-4 h-4" />
                  {loading ? t("loading") : (t("save") || "Save")}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleCancel}
                  disabled={loading}
                  className="flex-1 gap-2"
                >
                  <X className="w-4 h-4" />
                  {t("cancel") || "Cancel"}
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setIsEditing(true)}
                variant="outline"
                className="w-full gap-2"
              >
                <Edit2 className="w-4 h-4" />
                {t("editProfile") || "Edit Profile"}
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default ProfileDialog;
