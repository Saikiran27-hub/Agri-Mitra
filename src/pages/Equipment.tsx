import ModernFarmEquipment from "@/components/dashboard/ModernFarmEquipment";


const Equipment = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Modern Farm Equipment</h1>
                <p className="text-muted-foreground mt-2">
                    Discover the latest tools and machinery to modernize your farm and increase efficiency.
                </p>
            </div>

            <ModernFarmEquipment />
        </div>

    );
};

export default Equipment;
