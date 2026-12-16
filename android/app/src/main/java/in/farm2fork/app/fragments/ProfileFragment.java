package in.farm2fork.app.fragments;

import android.content.Intent;
import android.os.Bundle;
import android.view.LayoutInflater;
import android.view.View;
import android.view.ViewGroup;
import android.widget.AdapterView;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.Spinner;
import android.widget.TextView;
import androidx.annotation.NonNull;
import androidx.annotation.Nullable;
import androidx.fragment.app.Fragment;
import in.farm2fork.app.R;
import in.farm2fork.app.activities.AuthActivity;
import in.farm2fork.app.database.SessionManager;
import in.farm2fork.app.models.User;

public class ProfileFragment extends Fragment {
    @Nullable
    @Override
    public View onCreateView(@NonNull LayoutInflater inflater, @Nullable ViewGroup container, @Nullable Bundle savedInstanceState) {
        View view = inflater.inflate(R.layout.fragment_profile, container, false);
        SessionManager session = new SessionManager(requireContext());
        User user = session.getUser();

        TextView details = view.findViewById(R.id.profileDetails);
        details.setText(
            "Name: " + user.name + "\n"
                + "Role: " + user.role.toUpperCase() + "\n"
                + "Email: " + user.email + "\n"
                + "Phone: " + (user.phone.isEmpty() ? "Not set" : user.phone) + "\n"
                + "Location: " + user.district + ", " + user.state
        );

        Spinner langSpinner = view.findViewById(R.id.languageSpinner);
        String[] labels = {"English (en)", "தமிழ் (ta)", "हिन्दी (hi)", "తెలుగు (te)", "ಕನ್ನಡ (kn)"};
        String[] codes = {"en", "ta", "hi", "te", "kn"};
        langSpinner.setAdapter(new ArrayAdapter<>(requireContext(), android.R.layout.simple_spinner_dropdown_item, labels));

        String currentLang = session.getLanguage();
        for (int i = 0; i < codes.length; i++) {
            if (codes[i].equals(currentLang)) {
                langSpinner.setSelection(i);
                break;
            }
        }

        langSpinner.setOnItemSelectedListener(new AdapterView.OnItemSelectedListener() {
            boolean initial = true;
            @Override
            public void onItemSelected(AdapterView<?> parent, View v, int position, long id) {
                if (initial) {
                    initial = false;
                    return;
                }
                String chosen = codes[position];
                if (!chosen.equals(session.getLanguage())) {
                    session.setLanguage(chosen);
                    requireActivity().recreate();
                }
            }
            @Override public void onNothingSelected(AdapterView<?> parent) {}
        });

        Button btnLogout = view.findViewById(R.id.btnLogout);
        btnLogout.setOnClickListener(v -> {
            session.clear();
            startActivity(new Intent(requireContext(), AuthActivity.class));
            requireActivity().finish();
        });

        return view;
    }
}
