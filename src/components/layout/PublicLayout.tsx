import { ReactNode } from "react";
import PublicNavbar from "./PublicNavbar";

interface PublicLayoutProps {
    children: ReactNode;
}

const PublicLayout = ({ children }: PublicLayoutProps) => {
    return (
        <div className="min-h-screen flex flex-col bg-background font-sans">
            <PublicNavbar />
            <main className="flex-1">
                {children}
            </main>
            <footer className="border-t py-6">
                <div className="container mx-auto flex flex-col md:flex-row items-center justify-between px-4 gap-4">
                    <p className="text-sm text-muted-foreground text-center md:text-left">
                        © {new Date().getFullYear()} AgriMitra. All rights reserved.
                    </p>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                        <a href="#" className="hover:underline">Privacy</a>
                        <a href="#" className="hover:underline">Terms</a>
                        <a href="#" className="hover:underline">Contact</a>
                    </div>
                </div>
            </footer>
        </div>
    );
};

export default PublicLayout;
