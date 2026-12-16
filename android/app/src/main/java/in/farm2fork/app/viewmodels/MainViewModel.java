package in.farm2fork.app.viewmodels;

import android.app.Application;
import androidx.annotation.NonNull;
import androidx.lifecycle.AndroidViewModel;
import androidx.lifecycle.LiveData;
import in.farm2fork.app.models.AlertItem;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.models.Product;
import in.farm2fork.app.repositories.Farm2ForkRepository;
import java.util.List;

public class MainViewModel extends AndroidViewModel {
    private final Farm2ForkRepository repository;

    public MainViewModel(@NonNull Application application) {
        super(application);
        this.repository = new Farm2ForkRepository(application);
    }

    public LiveData<List<Product>> getProducts() {
        return repository.getProducts();
    }

    public LiveData<List<MarketPrice>> getMarketPrices() {
        return repository.getMarketPrices();
    }

    public LiveData<List<AlertItem>> getAlerts() {
        return repository.getAlerts();
    }

    public void addProduct(Product product) {
        repository.addProduct(product);
    }

    public void deleteProduct(String id) {
        repository.deleteProduct(id);
    }

    public void markAlertRead(String id) {
        repository.markAlertRead(id);
    }
}
