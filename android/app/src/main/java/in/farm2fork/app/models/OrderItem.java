package in.farm2fork.app.models;

public class OrderItem {
    public String id;
    public String productName;
    public String buyerName;
    public String farmerName;
    public double quantityKg;
    public double totalAmount;
    public String status; // pending, confirmed, in_transit, delivered
    public String createdAt;

    public OrderItem() {}

    public OrderItem(String id, String productName, String buyerName, String farmerName,
                     double quantityKg, double totalAmount, String status, String createdAt) {
        this.id = id;
        this.productName = productName;
        this.buyerName = buyerName;
        this.farmerName = farmerName;
        this.quantityKg = quantityKg;
        this.totalAmount = totalAmount;
        this.status = status;
        this.createdAt = createdAt;
    }
}
