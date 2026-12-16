package in.farm2fork.app.utils;

import in.farm2fork.app.models.PriceForecast;
import java.util.ArrayList;
import java.util.List;

/**
 * OLS + EMA-7 Regression Price Forecaster (Java port of src/lib/mlPredictor.ts).
 */
public final class PriceForecastEngine {
    private PriceForecastEngine() {}

    public static PriceForecast predict(String cropName, double[] history, double mspPrice, int horizonDays) {
        PriceForecast result = new PriceForecast();
        result.cropName = cropName;
        if (history == null || history.length == 0) {
            result.currentPrice = mspPrice;
            result.predicted7d = mspPrice;
            result.predicted14d = mspPrice;
            result.recommendation = "SELL NOW";
            result.rationale = "Insufficient historical data; using MSP baseline.";
            result.forecastSeries = new ArrayList<>();
            return result;
        }

        int n = history.length;
        double current = history[n - 1];
        result.currentPrice = current;

        // Ordinary Least Squares (OLS)
        double sumX = 0, sumY = 0, sumXY = 0, sumXX = 0;
        for (int i = 0; i < n; i++) {
            sumX += i;
            sumY += history[i];
            sumXY += i * history[i];
            sumXX += i * i;
        }
        double meanX = sumX / n;
        double meanY = sumY / n;
        double denom = sumXX - n * meanX * meanX;
        double slope = denom == 0 ? 0 : (sumXY - n * meanX * meanY) / denom;
        double intercept = meanY - slope * meanX;

        // EMA-7
        double alpha = 2.0 / (7 + 1);
        double ema = history[0];
        for (int i = 1; i < n; i++) {
            ema = alpha * history[i] + (1 - alpha) * ema;
        }

        // Fit metrics (R^2, RMSE)
        double ssRes = 0, ssTot = 0;
        for (int i = 0; i < n; i++) {
            double pred = intercept + slope * i;
            double err = history[i] - pred;
            ssRes += err * err;
            ssTot += (history[i] - meanY) * (history[i] - meanY);
        }
        result.rmse = Math.round(Math.sqrt(ssRes / n) * 100.0) / 100.0;
        result.rSquared = ssTot == 0 ? 1.0 : Math.max(0.0, Math.round((1.0 - ssRes / ssTot) * 1000.0) / 1000.0);

        List<Double> series = new ArrayList<>();
        for (int d = 1; d <= horizonDays; d++) {
            double olsPred = intercept + slope * (n - 1 + d);
            double blended = 0.65 * olsPred + 0.35 * (ema + slope * d);
            series.add(Math.round(Math.max(mspPrice * 0.8, blended) * 100.0) / 100.0);
        }
        result.forecastSeries = series;
        result.predicted7d = series.size() >= 7 ? series.get(6) : current;
        result.predicted14d = series.get(series.size() - 1);
        result.expectedPct7d = Math.round(((result.predicted7d - current) / current) * 1000.0) / 10.0;
        result.expectedPct14d = Math.round(((result.predicted14d - current) / current) * 1000.0) / 10.0;

        if (result.expectedPct14d >= 4.0) {
            result.recommendation = "HOLD 10-14 DAYS";
            result.rationale = "Upward OLS + EMA-7 momentum detected.";
        } else if (result.expectedPct7d >= 2.0) {
            result.recommendation = "HOLD 7 DAYS";
            result.rationale = "Short-term price appreciation expected.";
        } else {
            result.recommendation = "SELL NOW";
            result.rationale = "Prices are near peak or stabilizing.";
        }
        return result;
    }
}
