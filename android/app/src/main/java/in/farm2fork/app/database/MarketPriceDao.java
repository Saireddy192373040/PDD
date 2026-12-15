package in.farm2fork.app.database;

import androidx.lifecycle.LiveData;
import androidx.room.Dao;
import androidx.room.Insert;
import androidx.room.OnConflictStrategy;
import androidx.room.Query;
import in.farm2fork.app.models.MarketPrice;
import java.util.List;

@Dao
public interface MarketPriceDao {
    @Query("SELECT * FROM market_prices ORDER BY crop ASC")
    LiveData<List<MarketPrice>> getAllPrices();

    @Insert(onConflict = OnConflictStrategy.REPLACE)
    void insertAll(List<MarketPrice> prices);
}
