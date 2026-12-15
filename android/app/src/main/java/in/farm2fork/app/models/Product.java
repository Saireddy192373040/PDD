package in.farm2fork.app.models;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.PrimaryKey;

@Entity(tableName = "products")
public class Product {
    @PrimaryKey
    @NonNull
    public String id = "";
    public String name;
    public String category;
    public double pricePerKg;
    public double quantityKg;
    public String unit;
    public String farmerName;
    public String farmerId;
    public String location;
    public String imageUrl;
    public boolean available;

    public Product() {}

    public Product(@NonNull String id, String name, String category, double pricePerKg, double quantityKg, String farmerName, String location) {
        this.id = id;
        this.name = name;
        this.category = category;
        this.pricePerKg = pricePerKg;
        this.quantityKg = quantityKg;
        this.unit = "kg";
        this.farmerName = farmerName;
        this.location = location;
        this.available = true;
    }
}
