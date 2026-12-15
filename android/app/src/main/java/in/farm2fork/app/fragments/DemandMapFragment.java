package in.farm2fork.app.fragments;

import android.content.pm.ApplicationInfo;
import android.content.pm.PackageManager;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import com.google.android.gms.maps.CameraUpdateFactory;
import com.google.android.gms.maps.GoogleMap;
import com.google.android.gms.maps.OnMapReadyCallback;
import com.google.android.gms.maps.SupportMapFragment;
import com.google.android.gms.maps.model.LatLng;
import com.google.android.gms.maps.model.MarkerOptions;
import in.farm2fork.app.R;
import in.farm2fork.app.adapters.SimpleTextAdapter;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.viewmodels.MainViewModel;
import java.util.ArrayList;
import java.util.List;

public class DemandMapFragment extends Fragment implements OnMapReadyCallback {
    private GoogleMap googleMap;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_demand_map, container, false);
        ViewGroup mapContainer = view.findViewById(R.id.googleMapContainer);

        if (hasMapsApiKey()) {
            SupportMapFragment mapFragment = SupportMapFragment.newInstance();
            getChildFragmentManager().beginTransaction()
                .replace(R.id.googleMapContainer, mapFragment)
                .commit();
            mapFragment.getMapAsync(this);
        } else {
            RecyclerView rv = new RecyclerView(requireContext());
            rv.setLayoutManager(new LinearLayoutManager(requireContext()));
            SimpleTextAdapter adapter = new SimpleTextAdapter();
            rv.setAdapter(adapter);
            mapContainer.addView(rv, new ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            ));

            MainViewModel vm = new ViewModelProvider(requireActivity()).get(MainViewModel.class);
            vm.getMarketPrices().observe(getViewLifecycleOwner(), prices -> {
                List<String> rows = new ArrayList<>();
                if (prices != null) {
                    for (MarketPrice m : prices) {
                        rows.add(m.mandi + " (" + m.state + ")\nCrop: " + m.crop
                            + " • Modal: ₹" + m.modalPrice + "/qtl\nCoordinates: " + m.lat + ", " + m.lng);
                    }
                }
                adapter.setItems(rows);
            });
        }
        return view;
    }

    private boolean hasMapsApiKey() {
        try {
            ApplicationInfo ai = requireContext().getPackageManager()
                .getApplicationInfo(requireContext().getPackageName(), PackageManager.GET_META_DATA);
            if (ai.metaData == null) return false;
            String key = ai.metaData.getString("com.google.android.geo.API_KEY", "");
            return key != null && !key.trim().isEmpty();
        } catch (PackageManager.NameNotFoundException e) {
            return false;
        }
    }

    @Override
    public void onMapReady(@NonNull GoogleMap map) {
        this.googleMap = map;
        LatLng indiaCenter = new LatLng(17.3850, 78.4867);
        googleMap.moveCamera(CameraUpdateFactory.newLatLngZoom(indiaCenter, 6f));

        MainViewModel vm = new ViewModelProvider(requireActivity()).get(MainViewModel.class);
        vm.getMarketPrices().observe(getViewLifecycleOwner(), prices -> {
            if (prices == null || googleMap == null) return;
            googleMap.clear();
            for (MarketPrice m : prices) {
                googleMap.addMarker(new MarkerOptions()
                    .position(new LatLng(m.lat, m.lng))
                    .title(m.mandi + " (" + m.crop + ")")
                    .snippet("Modal: ₹" + m.modalPrice + "/qtl"));
            }
        });
    }
}
