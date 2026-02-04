import { User } from "@supabase/supabase-js";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { LogOut } from "lucide-react";
import LanguageSelector from "./LanguageSelector";
import NotificationDropdown from "./NotificationDropdown";
import ProfileDialog from "./ProfileDialog";
import { useLanguage } from "@/contexts/LanguageContext";

interface DashboardHeaderProps {
  user: User | null;
  onLogout: () => void;
}

const DashboardHeader = ({ user, onLogout }: DashboardHeaderProps) => {
  const { t } = useLanguage();
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [userName, setUserName] = useState<string>("");

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    if (!user) return;
    
    try {
      const { data } = await supabase
        .from("profiles")
        .select("full_name, avatar_url")
        .eq("id", user.id)
        .maybeSingle();

      if (data) {
        setUserName(data.full_name || user.user_metadata?.full_name || "User");
        setAvatarUrl(data.avatar_url);
      }
    } catch (error) {
      console.error("Error fetching profile:", error);
    }
  };

  const getInitial = () => {
    return (userName?.[0] || user?.user_metadata?.full_name?.[0] || user?.phone?.[3] || "U").toUpperCase();
  };

  return (
    <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent">
                AgriMitra
              </h1>
              <p className="text-sm text-muted-foreground">Your Farming Companion</p>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <LanguageSelector />
            <NotificationDropdown />
            
            {/* Profile Button */}
            <ProfileDialog user={user} onAvatarUpdate={fetchProfile}>
              <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-semibold text-sm overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    getInitial()
                  )}
                </div>
                <span className="text-sm font-medium max-w-[120px] truncate">
                  {userName || user?.user_metadata?.full_name || user?.phone || t("user") || "User"}
                </span>
              </button>
            </ProfileDialog>

            {/* Mobile Profile Button */}
            <ProfileDialog user={user} onAvatarUpdate={fetchProfile}>
              <Button 
                variant="ghost" 
                size="icon"
                className="sm:hidden"
              >
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-semibold text-sm overflow-hidden">
                  {avatarUrl ? (
                    <img src={avatarUrl} alt="Profile" className="w-full h-full object-cover" />
                  ) : (
                    getInitial()
                  )}
                </div>
              </Button>
            </ProfileDialog>

            <Button 
              onClick={onLogout} 
              variant="outline"
              className="gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span className="hidden sm:inline">{t("logout")}</span>
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
