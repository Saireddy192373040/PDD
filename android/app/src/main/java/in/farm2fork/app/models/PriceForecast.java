package in.farm2fork.app.models;

import java.util.List;

public class PriceForecast {
    public String cropName;
    public double currentPrice;
    public double predicted7d;
    public double predicted14d;
    public double expectedPct7d;
    public double expectedPct14d;
    public double rSquared;
    public double rmse;
    public String recommendation; // SELL NOW, HOLD 7 DAYS, HOLD 10-14 DAYS
    public String rationale;
    public List<Double> forecastSeries;

    public PriceForecast() {}
}
