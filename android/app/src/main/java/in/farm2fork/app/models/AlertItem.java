package in.farm2fork.app.models;

import androidx.annotation.NonNull;
import androidx.room.Entity;
import androidx.room.PrimaryKey;

@Entity(tableName = "alerts")
public class AlertItem {
    @PrimaryKey
    @NonNull
    public String id = "";
    public String title;
    public String message;
    public String type; // price, demand, order, weather
    public String timestamp;
    public boolean unread;

    public AlertItem() {}

    public AlertItem(@NonNull String id, String title, String message, String type, String timestamp, boolean unread) {
        this.id = id;
        this.title = title;
        this.message = message;
        this.type = type;
        this.timestamp = timestamp;
        this.unread = unread;
    }
}
