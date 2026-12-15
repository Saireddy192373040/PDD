package in.farm2fork.app.database;

import androidx.lifecycle.LiveData;
import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import in.farm2fork.app.models.AlertItem;
import java.util.List;

@Dao
public interface AlertDao {
    @Query("SELECT * FROM alerts ORDER BY timestamp DESC")
    LiveData<List<AlertItem>> getAllAlerts();

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertAll(List<AlertItem> alerts);

    @Query("UPDATE alerts SET unread = 0 WHERE id = :id")
    void markRead(String id);
}
