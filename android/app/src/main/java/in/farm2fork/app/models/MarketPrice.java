package in.farm2fork.app.models;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.PrimaryKey;

@Entity(tableName = "market_prices")
public class MarketPrice {
    @PrimaryKey
    @NonNull
    public String id = "";
    public String crop;
    public String variety;
    public String mandi;
    public String district;
    public String state;
    public double minPrice;
    public double maxPrice;
    public double modalPrice;
    public double mspPrice;
    public double changePct;
    public double lat;
    public double lng;
    public String updatedAt;

    public MarketPrice() {}

    public MarketPrice(@NonNull String id, String crop, String mandi, String district, String state,
                       double minPrice, double maxPrice, double modalPrice, double mspPrice, double changePct,
                       double lat, double lng) {
        this.id = id;
        this.crop = crop;
        this.mandi = mandi;
        this.district = district;
        this.state = state;
        this.minPrice = minPrice;
        this.maxPrice = maxPrice;
        this.modalPrice = modalPrice;
        this.mspPrice = mspPrice;
        this.changePct = changePct;
        this.lat = lat;
        this.lng = lng;
    }
}
