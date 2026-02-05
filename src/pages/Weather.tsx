import WeatherAdvisory from "@/components/dashboard/WeatherAdvisory";
import WeatherForecast from "@/components/dashboard/WeatherForecast";


const Weather = () => {
    return (

        <div className="container mx-auto px-4 py-8 space-y-8 animate-fade-in">
            <h1 className="text-3xl font-bold tracking-tight">Weather Advisory & Forecast</h1>
            <p className="text-muted-foreground">
                Stay updated with real-time weather conditions and farming recommendations tailored for your crops.
            </p>

            <div className="grid lg:grid-cols-2 gap-8">
                <WeatherAdvisory />
                {/* Add more detailed weather info or map here if available later */}
            </div>

            <WeatherForecast />
        </div>

    );
};

export default Weather;
