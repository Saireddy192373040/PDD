package in.farm2fork.app.repositories;

import android.content.Context;
import androidx.lifecycle.LiveData;
import in.farm2fork.app.database.AppDatabase;
import in.farm2fork.app.models.AlertItem;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.models.Product;
import java.util.Arrays;
import java.util.List;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;

public class Farm2ForkRepository {
    private final AppDatabase db;
    private final ExecutorService executor = Executors.newSingleThreadExecutor();

    public Farm2ForkRepository(Context context) {
        this.db = AppDatabase.getInstance(context);
        seedBaselineIfNeeded();
    }

    public LiveData<List<Product>> getProducts() {
        return db.productDao().getAllProducts();
    }

    public LiveData<List<MarketPrice>> getMarketPrices() {
        return db.marketPriceDao().getAllPrices();
    }

    public LiveData<List<AlertItem>> getAlerts() {
        return db.alertDao().getAllAlerts();
    }

    public void addProduct(Product product) {
        executor.execute(() -> db.productDao().insert(product));
    }

    public void deleteProduct(String id) {
        executor.execute(() -> db.productDao().deleteById(id));
    }

    public void markAlertRead(String id) {
        executor.execute(() -> db.alertDao().markRead(id));
    }

    private void seedBaselineIfNeeded() {
        executor.execute(() -> {
            List<Product> products = Arrays.asList(
                new Product("p1", "Organic Sona Masoori Rice", "Grains", 54.0, 500, "Ramesh Reddy", "Nizamabad, Telangana"),
                new Product("p2", "Guntur Sannam Chilli", "Spices", 185.0, 200, "Lakshmi Devi", "Guntur, Andhra Pradesh"),
                new Product("p3", "Alphonso Mango", "Fruits", 140.0, 150, "Suresh Patil", "Ratnagiri, Maharashtra"),
                new Product("p4", "Fresh Roma Tomatoes", "Vegetables", 28.0, 350, "Venkatesh Rao", "Madanapalle, AP")
            );
            db.productDao().insertAll(products);

            List<MarketPrice> prices = Arrays.asList(
                new MarketPrice("m1", "Paddy (Sona Masoori)", "Bowenpally Mandi", "Hyderabad", "Telangana", 2150, 2420, 2310, 2300, 2.4, 17.4698, 78.4772),
                new MarketPrice("m2", "Red Chilli (Teja)", "Guntur Mirchi Yard", "Guntur", "Andhra Pradesh", 17200, 19800, 18500, 16500, 3.8, 16.3067, 80.4365),
                new MarketPrice("m3", "Tomato (Hybrid)", "Madanapalle Mandi", "Chittoor", "Andhra Pradesh", 2200, 3100, 2800, 2000, -1.5, 13.5503, 78.5029),
                new MarketPrice("m4", "Turmeric (Finger)", "Nizamabad Mandi", "Nizamabad", "Telangana", 12400, 14100, 13400, 11800, 4.2, 18.6725, 78.0941)
            );
            db.marketPriceDao().insertAll(prices);

            List<AlertItem> alerts = Arrays.asList(
                new AlertItem("a1", "Price Surge: Turmeric", "Nizamabad Mandi modal price up +4.2% (₹13,400/qtl)", "price", "Today, 09:15 AM", true),
                new AlertItem("a2", "High Buyer Demand", "Bulk demand for Sona Masoori Rice in Hyderabad", "demand", "Today, 08:30 AM", true),
                new AlertItem("a3", "Order #F2F-1042 Confirmed", "200 kg Organic Rice scheduled for pickup", "order", "Yesterday", false)
            );
            db.alertDao().insertAll(alerts);
        });
    }
}
