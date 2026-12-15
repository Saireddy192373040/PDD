package in.farm2fork.app.models;

public class User {
    public String id;
    public String name;
    public String email;
    public String phone;
    public String role; // farmer, aggregator, buyer, admin
    public String district;
    public String state;
    public String avatarUrl;

    public User() {}

    public User(String id, String name, String email, String phone, String role, String district, String state) {
        this.id = id;
        this.name = name;
        this.email = email;
        this.phone = phone;
        this.role = role;
        this.district = district;
        this.state = state;
    }
}
