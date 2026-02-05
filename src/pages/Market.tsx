import MarketPrices from "@/components/dashboard/MarketPrices";


const Market = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <div>
                <h1 className="text-3xl font-bold tracking-tight">Market Intelligence</h1>
                <p className="text-muted-foreground mt-2">
                    Track live mandi prices, analyze trends, and make informed selling decisions.
                </p>
            </div>

            <MarketPrices />
        </div>

    );
};

export default Market;
