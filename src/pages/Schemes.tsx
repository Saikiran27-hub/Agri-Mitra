import GovernmentSchemes from "@/components/dashboard/GovernmentSchemes";


const Schemes = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Government Schemes</h1>
                <p className="text-muted-foreground mt-2">
                    Explore subsidies, financial support, and welfare programs available for farmers.
                </p>
            </div>

            <GovernmentSchemes />
        </div>

    );
};

export default Schemes;
