import { User } from "@supabase/supabase-js";
import { Button } from "@/components/ui/button";
import { Sprout, LogOut, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import LanguageSelector from "./LanguageSelector";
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
            <Button variant="ghost" size="icon" className="relative">
              <Bell className="w-5 h-5" />
              <Badge className="absolute -top-1 -right-1 w-5 h-5 flex items-center justify-center p-0 text-xs bg-secondary">
                3
              </Badge>
            </Button>
            <div className="hidden sm:flex items-center gap-2 px-3 py-2 rounded-lg bg-muted/50">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary to-primary/80 flex items-center justify-center text-primary-foreground font-semibold text-sm">
                {(user?.user_metadata?.full_name?.[0] || user?.email?.[0] || "U").toUpperCase()}
              </div>
              <span className="text-sm font-medium">
                {user?.user_metadata?.full_name || user?.email}
              </span>
            </div>
            <Button 
              onClick={onLogout} 
              variant="outline"
              className="gap-2 hover:bg-destructive/10 hover:text-destructive hover:border-destructive/50 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              {t("logout")}
            </Button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default DashboardHeader;
