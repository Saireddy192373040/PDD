package in.farm2fork.app;

import static org.junit.Assert.*;

import in.farm2fork.app.models.PriceForecast;
import in.farm2fork.app.utils.PriceForecastEngine;
import org.junit.Test;

public class PriceForecastEngineTest {
    @Test
    public void predict_upwardTrend_returnsHoldRecommendation() {
        double[] history = {2100, 2150, 2200, 2250, 2300, 2350, 2400};
        PriceForecast fc = PriceForecastEngine.predict("Paddy", history, 2200, 14);
        assertEquals("Paddy", fc.cropName);
        assertEquals(2400.0, fc.currentPrice, 0.01);
        assertTrue(fc.predicted14d > fc.currentPrice);
        assertEquals("HOLD 10-14 DAYS", fc.recommendation);
        assertEquals(14, fc.forecastSeries.size());
    }

    @Test
    public void predict_emptyHistory_fallsBackToMsp() {
        PriceForecast fc = PriceForecastEngine.predict("Tomato", new double[0], 2000, 14);
        assertEquals(2000.0, fc.currentPrice, 0.01);
        assertEquals("SELL NOW", fc.recommendation);
    }
}
