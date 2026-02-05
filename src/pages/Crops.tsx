import CropRecommendation from "@/components/dashboard/CropRecommendation";
import CropManagement from "@/components/dashboard/CropManagement";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const Crops = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Crop Management</h1>
                <p className="text-muted-foreground mt-2">
                    Get AI-powered crop recommendations and manage your farm's crop lifecycle.
                </p>
            </div>

            <Tabs defaultValue="recommend" className="space-y-6">
                <TabsList>
                    <TabsTrigger value="recommend">AI Recommendation</TabsTrigger>
                    <TabsTrigger value="manage">My Crops</TabsTrigger>
                </TabsList>

                <TabsContent value="recommend" className="space-y-6">
                    <CropRecommendation />
                </TabsContent>

                <TabsContent value="manage" className="space-y-6">
                    <CropManagement />
                </TabsContent>
            </Tabs>
        </div>

    );
};

export default Crops;
