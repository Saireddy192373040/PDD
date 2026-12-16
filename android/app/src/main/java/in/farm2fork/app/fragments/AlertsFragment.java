package in.farm2fork.app.fragments;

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
import in.farm2fork.app.R;
import in.farm2fork.app.adapters.SimpleTextAdapter;
import in.farm2fork.app.models.AlertItem;
import in.farm2fork.app.viewmodels.MainViewModel;
import java.util.ArrayList;
import java.util.List;

public class AlertsFragment extends Fragment {
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_alerts, container, false);
        RecyclerView rv = view.findViewById(R.id.alertsRecycler);
        rv.setLayoutManager(new LinearLayoutManager(requireContext()));
        SimpleTextAdapter adapter = new SimpleTextAdapter();
        rv.setAdapter(adapter);

        MainViewModel vm = new ViewModelProvider(requireActivity()).get(MainViewModel.class);
        vm.getAlerts().observe(getViewLifecycleOwner(), alerts -> {
            List<String> rows = new ArrayList<>();
            if (alerts != null) {
                for (AlertItem a : alerts) {
                    rows.add((a.unread ? "[NEW] " : "") + a.title + "\n" + a.message + "\n" + a.timestamp);
                }
            }
            adapter.setItems(rows);
        });
        return view;
    }
}
