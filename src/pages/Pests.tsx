import PestFinder from "@/components/dashboard/PestFinder";


const Pests = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Pest & Disease Detection</h1>
                <p className="text-muted-foreground mt-2">
                    Identify potential pests and diseases early using our AI detection system.
                </p>
            </div>

            <div className="max-w-4xl mx-auto">
                <PestFinder />
            </div>
        </div>

    );
};

export default Pests;
