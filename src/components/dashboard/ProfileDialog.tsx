import { useState, useEffect, useRef } from "react";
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
import { User as UserIcon, Phone, Edit2, Save, X, Copy, Camera, Loader2 } from "lucide-react";

interface ProfileDialogProps {
  user: User | null;
  children: React.ReactNode;
  onAvatarUpdate?: () => void;
}

interface ProfileData {
  full_name: string;
  phone: string | null;
  user_code: string | null;
  avatar_url: string | null;
}

const ProfileDialog = ({ user, children, onAvatarUpdate }: ProfileDialogProps) => {
  const { t } = useLanguage();
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [profile, setProfile] = useState<ProfileData>({
    full_name: "",
    phone: null,
    user_code: null,
    avatar_url: null,
  });
  const [editedProfile, setEditedProfile] = useState<ProfileData>({
    full_name: "",
    phone: null,
    user_code: null,
    avatar_url: null,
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
        .select("full_name, phone, user_code, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (error) throw error;

      const profileData = {
        full_name: data?.full_name || user.user_metadata?.full_name || "",
        phone: data?.phone || user.phone || null,
        user_code: data?.user_code || null,
        avatar_url: data?.avatar_url || null,
      };

      setProfile(profileData);
      setEditedProfile(profileData);
    } catch (error: any) {
      console.error("Error fetching profile:", error);
    }
  };

  const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file || !user) return;

    // Validate file type
    if (!file.type.startsWith('image/')) {
      toast({
        title: t("error"),
        description: t("invalidImageType") || "Please select a valid image file",
        variant: "destructive",
      });
      return;
    }

    // Validate file size (max 5MB)
    if (file.size > 5 * 1024 * 1024) {
      toast({
        title: t("error"),
        description: t("imageTooLarge") || "Image must be less than 5MB",
        variant: "destructive",
      });
      return;
    }

    setUploadingImage(true);

    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `${user.id}/avatar.${fileExt}`;

      // Upload to storage
      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: { publicUrl } } = supabase.storage
        .from('avatars')
        .getPublicUrl(fileName);

      // Add cache-busting query param
      const avatarUrl = `${publicUrl}?t=${Date.now()}`;

      // Update profile with new avatar URL
      const { error: updateError } = await supabase
        .from("profiles")
        .update({ avatar_url: avatarUrl })
        .eq("id", user.id);

      if (updateError) throw updateError;

      setProfile(prev => ({ ...prev, avatar_url: avatarUrl }));
      setEditedProfile(prev => ({ ...prev, avatar_url: avatarUrl }));
      
      // Notify parent to refresh avatar
      onAvatarUpdate?.();

      toast({
        title: t("success") || "Success",
        description: t("avatarUpdated") || "Profile picture updated successfully",
      });
    } catch (error: any) {
      console.error("Error uploading image:", error);
      toast({
        title: t("error"),
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setUploadingImage(false);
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

      setProfile(prev => ({
        ...prev,
        full_name: editedProfile.full_name,
        phone: editedProfile.phone,
      }));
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

  const copyUserCode = () => {
    if (profile.user_code) {
      navigator.clipboard.writeText(profile.user_code);
      toast({
        title: t("copied") || "Copied",
        description: t("userIdCopied") || "User ID copied to clipboard",
      });
    }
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
          {/* Profile Avatar with Upload */}
          <div className="flex justify-center">
            <div className="relative group">
              <div className="w-20 h-20 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground text-3xl font-bold shadow-lg overflow-hidden">
                {profile.avatar_url ? (
                  <img 
                    src={profile.avatar_url} 
                    alt="Profile" 
                    className="w-full h-full object-cover"
                  />
                ) : (
                  (profile.full_name?.[0] || "U").toUpperCase()
                )}
              </div>
              
              {/* Upload overlay */}
              <button
                onClick={() => fileInputRef.current?.click()}
                disabled={uploadingImage}
                className="absolute inset-0 rounded-full bg-black/50 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
              >
                {uploadingImage ? (
                  <Loader2 className="w-6 h-6 text-white animate-spin" />
                ) : (
                  <Camera className="w-6 h-6 text-white" />
                )}
              </button>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>
          </div>

          {/* User ID (10-digit unique code) */}
          <div className="space-y-2">
            <Label className="text-muted-foreground text-sm">
              {t("userId") || "User ID"}
            </Label>
            <div className="flex items-center gap-2 p-3 rounded-lg bg-muted/50">
              <code className="text-sm flex-1 font-mono tracking-wider">
                {profile.user_code || "Generating..."}
              </code>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={copyUserCode}
                disabled={!profile.user_code}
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
