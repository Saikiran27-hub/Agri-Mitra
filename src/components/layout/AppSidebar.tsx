import { Link, useLocation } from "react-router-dom";
import {
    LayoutDashboard,
    CloudSun,
    TrendingUp,
    Sprout,
    Bug,
    FileText,
    Tractor,
    LogOut,
    ChevronLeft,
    ChevronRight,
    Settings
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "@/components/ui/button";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";

interface AppSidebarProps {
    isCollapsed: boolean;
    setIsCollapsed: (value: boolean) => void;
    onLogout: () => void;
}

const AppSidebar = ({ isCollapsed, setIsCollapsed, onLogout }: AppSidebarProps) => {
    const location = useLocation();

    const navItems = [
        { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
        { name: "Weather", path: "/weather", icon: CloudSun },
        { name: "Market", path: "/market", icon: TrendingUp },
        { name: "Crops", path: "/crops", icon: Sprout },
        { name: "Pests", path: "/pests", icon: Bug },
        { name: "Schemes", path: "/schemes", icon: FileText },
        { name: "Equipment", path: "/equipment", icon: Tractor },
    ];

    const isActive = (path: string) => location.pathname === path;

    return (
        <aside
            className={cn(
                "relative hidden h-screen border-r bg-background md:flex md:flex-col transition-all duration-300",
                isCollapsed ? "w-16" : "w-64"
            )}
        >
            <div className="flex h-16 items-center border-b px-4">
                {/* Brand */}
                <div className={cn("flex items-center gap-2 overflow-hidden transition-all", isCollapsed ? "w-0 opacity-0" : "w-auto opacity-100")}>
                    <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-primary">
                        <Sprout className="h-5 w-5 text-primary-foreground" />
                    </div>
                    <span className="text-lg font-bold bg-gradient-to-r from-primary to-primary/80 bg-clip-text text-transparent truncate">
                        AgriMitra
                    </span>
                </div>

                {/* Logo only when collapsed */}
                <div className={cn("absolute left-4 flex h-8 w-8 items-center justify-center rounded-lg bg-primary transition-all", isCollapsed ? "opacity-100" : "opacity-0 pointer-events-none")}>
                    <Sprout className="h-5 w-5 text-primary-foreground" />
                </div>

                {/* Toggle Button */}
                <Button
                    variant="ghost"
                    size="icon"
                    className="absolute -right-3 top-20 h-6 w-6 rounded-full border bg-background shadow-md z-20 hover:bg-accent"
                    onClick={() => setIsCollapsed(!isCollapsed)}
                >
                    {isCollapsed ? <ChevronRight className="h-3 w-3" /> : <ChevronLeft className="h-3 w-3" />}
                </Button>
            </div>

            <div className="flex-1 overflow-auto py-4">
                <nav className="grid gap-1 px-2">
                    <TooltipProvider delayDuration={0}>
                        {navItems.map((item, index) => (
                            isCollapsed ? (
                                <Tooltip key={index}>
                                    <TooltipTrigger asChild>
                                        <Button
                                            variant={isActive(item.path) ? "secondary" : "ghost"}
                                            size="icon"
                                            className={cn("h-10 w-10", isActive(item.path) && "bg-secondary")}
                                            asChild
                                        >
                                            <Link to={item.path}>
                                                <item.icon className="h-5 w-5" />
                                                <span className="sr-only">{item.name}</span>
                                            </Link>
                                        </Button>
                                    </TooltipTrigger>
                                    <TooltipContent side="right">
                                        {item.name}
                                    </TooltipContent>
                                </Tooltip>
                            ) : (
                                <Button
                                    key={index}
                                    variant={isActive(item.path) ? "secondary" : "ghost"}
                                    className={cn("justify-start gap-3", isActive(item.path) && "bg-accent font-medium")}
                                    asChild
                                >
                                    <Link to={item.path}>
                                        <item.icon className="h-4 w-4" />
                                        {item.name}
                                    </Link>
                                </Button>
                            )
                        ))}
                    </TooltipProvider>
                </nav>
            </div>

            <div className="border-t p-2">
                <nav className="grid gap-1">
                    {isCollapsed ? (
                        <TooltipProvider delayDuration={0}>
                            <Tooltip>
                                <TooltipTrigger asChild>
                                    <Button variant="ghost" size="icon" className="h-10 w-10" onClick={onLogout}>
                                        <LogOut className="h-5 w-5 text-destructive" />
                                        <span className="sr-only">Log Out</span>
                                    </Button>
                                </TooltipTrigger>
                                <TooltipContent side="right">Log Out</TooltipContent>
                            </Tooltip>
                        </TooltipProvider>
                    ) : (
                        <Button variant="ghost" className="justify-start gap-3 text-destructive hover:text-destructive hover:bg-destructive/10" onClick={onLogout}>
                            <LogOut className="h-4 w-4" />
                            Log Out
                        </Button>
                    )}
                </nav>
            </div>
        </aside>
    );
};

export default AppSidebar;
