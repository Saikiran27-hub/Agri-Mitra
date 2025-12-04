import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Sprout, LogOut, UserCircle } from "lucide-react";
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

  return (
    <header className="border-b bg-card/50 backdrop-blur-sm sticky top-0 z-50 shadow-sm">
      <div className="container mx-auto px-4 py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 bg-gradient-to-br from-primary to-primary/80 rounded-xl flex items-center justify-center shadow-md">
              <Sprout className="w-6 h-6 text-primary-foreground" />
            </div>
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
            <ProfileDialog user={user}>
              <button className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50 hover:bg-muted transition-colors cursor-pointer">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-semibold text-sm">
                  {(user?.user_metadata?.full_name?.[0] || user?.phone?.[3] || "U").toUpperCase()}
                </div>
                <span className="text-sm font-medium max-w-[120px] truncate">
                  {user?.user_metadata?.full_name || user?.phone || t("user") || "User"}
                </span>
                <UserCircle className="w-4 h-4 text-muted-foreground" />
              </button>
            </ProfileDialog>

            {/* Mobile Profile Button */}
            <ProfileDialog user={user}>
              <Button 
                variant="ghost" 
                size="icon"
                className="sm:hidden"
              >
                <UserCircle className="w-5 h-5" />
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
