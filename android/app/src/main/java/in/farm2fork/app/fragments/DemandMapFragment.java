package in.farm2fork.app.fragments;

import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import com.google.android.gms.maps.CameraUpdateFactory;
import com.google.android.gms.maps.GoogleMap;
import com.google.android.gms.maps.OnMapReadyCallback;
import com.google.android.gms.maps.SupportMapFragment;
import com.google.android.gms.maps.model.LatLng;
import com.google.android.gms.maps.model.MarkerOptions;
import in.farm2fork.app.R;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.viewmodels.MainViewModel;

public class DemandMapFragment extends Fragment implements OnMapReadyCallback {
    private GoogleMap googleMap;

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_demand_map, container, false);
        SupportMapFragment mapFragment = (SupportMapFragment) getChildFragmentManager().findFragmentById(R.id.googleMapContainer);
        if (mapFragment != null) {
            mapFragment.getMapAsync(this);
        }
        return view;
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
