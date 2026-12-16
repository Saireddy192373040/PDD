package in.farm2fork.app.fragments;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import in.farm2fork.app.R;
import in.farm2fork.app.adapters.SimpleTextAdapter;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.models.PriceForecast;
import in.farm2fork.app.utils.PriceForecastEngine;
import in.farm2fork.app.viewmodels.MainViewModel;
import java.util.ArrayList;
import java.util.List;

public class MarketPricesFragment extends Fragment {
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_market_prices, container, false);
        TextView forecastCard = view.findViewById(R.id.mlForecastCard);
        double[] sampleHistory = {2180, 2210, 2240, 2260, 2290, 2300, 2310};
        PriceForecast fc = PriceForecastEngine.predict("Paddy (Sona Masoori)", sampleHistory, 2300, 14);
        forecastCard.setText(
            getString(R.string.price_forecast) + "\n"
                + fc.cropName + ": Current ₹" + fc.currentPrice
                + " → 7d ₹" + fc.predicted7d + " (" + fc.expectedPct7d + "%)"
                + " • 14d ₹" + fc.predicted14d + "\nDecision: " + fc.recommendation
                + " (R²=" + fc.rSquared + ", RMSE=₹" + fc.rmse + ")"
        );

        RecyclerView rv = view.findViewById(R.id.marketPricesRecycler);
        rv.setLayoutManager(new LinearLayoutManager(requireContext()));
        SimpleTextAdapter adapter = new SimpleTextAdapter();
        rv.setAdapter(adapter);

        MainViewModel vm = new ViewModelProvider(requireActivity()).get(MainViewModel.class);
        vm.getMarketPrices().observe(getViewLifecycleOwner(), prices -> {
            List<String> rows = new ArrayList<>();
            if (prices != null) {
                for (MarketPrice m : prices) {
                    rows.add(m.crop + " — " + m.mandi + " (" + m.state + ")\nModal: ₹" + m.modalPrice + "/qtl • MSP: ₹" + m.mspPrice + " • Change: " + m.changePct + "%");
                }
            }
            adapter.setItems(rows);
        });
        return view;
    }
}
