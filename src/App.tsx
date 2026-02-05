import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { LanguageProvider } from "./contexts/LanguageContext";
import { NotificationProvider } from "./contexts/NotificationContext";
import Index from "./pages/Index";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Weather from "./pages/Weather";
import Market from "./pages/Market";
import Crops from "./pages/Crops";
import Pests from "./pages/Pests";
import Schemes from "./pages/Schemes";
import Equipment from "./pages/Equipment";
import NotFound from "./pages/NotFound";
import AppLayout from "./components/layout/AppLayout";
import PublicLayout from "./components/layout/PublicLayout";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <LanguageProvider>
      <NotificationProvider>
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <Routes>
              {/* Public Routes */}
              <Route
                path="/"
                element={
                  <PublicLayout>
                    <Index />
                  </PublicLayout>
                }
              />
              <Route
                path="/auth"
                element={
                  <PublicLayout>
                    <Auth />
                  </PublicLayout>
                }
              />

              {/* Protected Routes */}
              <Route
                path="/dashboard"
                element={
                  <AppLayout>
                    <Dashboard />
                  </AppLayout>
                }
              />
              <Route
                path="/weather"
                element={
                  <AppLayout>
                    <Weather />
                  </AppLayout>
                }
              />
              <Route
                path="/market"
                element={
                  <AppLayout>
                    <Market />
                  </AppLayout>
                }
              />
              <Route
                path="/crops"
                element={
                  <AppLayout>
                    <Crops />
                  </AppLayout>
                }
              />
              <Route
                path="/pests"
                element={
                  <AppLayout>
                    <Pests />
                  </AppLayout>
                }
              />
              <Route
                path="/schemes"
                element={
                  <AppLayout>
                    <Schemes />
                  </AppLayout>
                }
              />
              <Route
                path="/equipment"
                element={
                  <AppLayout>
                    <Equipment />
                  </AppLayout>
                }
              />

              {/* Catch-all */}
              <Route path="*" element={<NotFound />} />
            </Routes>
          </BrowserRouter>
        </TooltipProvider>
      </NotificationProvider>
    </LanguageProvider>
  </QueryClientProvider>
);

export default App;
