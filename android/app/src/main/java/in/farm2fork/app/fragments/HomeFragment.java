package in.farm2fork.app.fragments;

import android.os.Bundle;
import android.text.Editable;
import android.text.TextWatcher;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.Button;
import android.widget.EditText;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import androidx.lifecycle.ViewModelProvider;
import androidx.recyclerview.widget.LinearLayoutManager;
import androidx.recyclerview.widget.RecyclerView;
import in.farm2fork.app.R;
import in.farm2fork.app.adapters.SimpleTextAdapter;
import in.farm2fork.app.database.SessionManager;
import in.farm2fork.app.models.Product;
import in.farm2fork.app.models.User;
import in.farm2fork.app.viewmodels.MainViewModel;
import java.util.ArrayList;
import java.util.List;

public class HomeFragment extends Fragment {
    private MainViewModel viewModel;
    private SimpleTextAdapter adapter;
    private List<Product> allProducts = new ArrayList<>();

    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_home, container, false);
        SessionManager session = new SessionManager(requireContext());
        User user = session.getUser();

        TextView welcome = view.findViewById(R.id.homeWelcome);
        TextView roleBadge = view.findViewById(R.id.homeRoleBadge);
        welcome.setText(getString(R.string.welcome_prefix) + " " + user.name);
        roleBadge.setText("Role: " + user.role.toUpperCase() + " • " + user.district);

        Button btnAdd = view.findViewById(R.id.btnAddProduct);
        if ("buyer".equalsIgnoreCase(user.role)) {
            btnAdd.setVisibility(View.GONE);
        }

        RecyclerView rv = view.findViewById(R.id.productsRecycler);
        rv.setLayoutManager(new LinearLayoutManager(requireContext()));
        adapter = new SimpleTextAdapter();
        rv.setAdapter(adapter);

        viewModel = new ViewModelProvider(requireActivity()).get(MainViewModel.class);
        viewModel.getProducts().observe(getViewLifecycleOwner(), products -> {
            allProducts = products != null ? products : new ArrayList<>();
            renderProducts("");
        });

        btnAdd.setOnClickListener(v -> {
            Product p = new Product(
                "p-" + System.currentTimeMillis(),
                "Fresh Harvest Batch",
                "Vegetables",
                45.0,
                100.0,
                user.name,
                user.district + ", " + user.state
            );
            viewModel.addProduct(p);
        });

        EditText searchInput = view.findViewById(R.id.searchProductsInput);
        searchInput.addTextChangedListener(new TextWatcher() {
            @Override public void beforeTextChanged(CharSequence s, int start, int count, int after) {}
            @Override public void onTextChanged(CharSequence s, int start, int before, int count) {
                renderProducts(s.toString());
            }
            @Override public void afterTextChanged(Editable s) {}
        });

        return view;
    }

    private void renderProducts(String query) {
        String q = query.trim().toLowerCase();
        List<String> rows = new ArrayList<>();
        for (Product p : allProducts) {
            if (q.isEmpty() || p.name.toLowerCase().contains(q) || p.category.toLowerCase().contains(q)) {
                rows.add(p.name + " (" + p.category + ")\n₹" + p.pricePerKg + "/kg • " + p.quantityKg + " kg • " + p.location);
            }
        }
        adapter.setItems(rows);
    }
}
