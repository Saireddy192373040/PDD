package in.farm2fork.app;

import android.content.Context;
import android.content.Intent;
import android.os.Bundle;
import androidx.appcompat.app.AppCompatActivity;
import androidx.fragment.app.Fragment;
import com.google.android.material.bottomnavigation.BottomNavigationView;
import in.farm2fork.app.activities.AuthActivity;
import in.farm2fork.app.database.SessionManager;
import in.farm2fork.app.fragments.AlertsFragment;
import in.farm2fork.app.fragments.DemandMapFragment;
import in.farm2fork.app.fragments.HomeFragment;
import in.farm2fork.app.fragments.MarketPricesFragment;
import in.farm2fork.app.fragments.ProfileFragment;
import in.farm2fork.app.utils.LocaleHelper;

public class MainActivity extends AppCompatActivity {
    @Override
    protected void attachBaseContext(Context newBase) {
        SessionManager session = new SessionManager(newBase);
        super.attachBaseContext(LocaleHelper.applyLocale(newBase, session.getLanguage()));
    }

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        if (!new SessionManager(this).isLoggedIn()) {
            startActivity(new Intent(this, AuthActivity.class));
            finish();
            return;
        }
        setContentView(R.layout.activity_main);

        BottomNavigationView bottomNav = findViewById(R.id.bottomNav);
        bottomNav.setOnItemSelectedListener(item -> {
            Fragment selected;
            int id = item.getItemId();
            if (id == R.id.nav_market) {
                selected = new MarketPricesFragment();
            } else if (id == R.id.nav_map) {
                selected = new DemandMapFragment();
            } else if (id == R.id.nav_alerts) {
                selected = new AlertsFragment();
            } else if (id == R.id.nav_profile) {
                selected = new ProfileFragment();
            } else {
                selected = new HomeFragment();
            }
            getSupportFragmentManager()
                .beginTransaction()
                .replace(R.id.fragmentContainer, selected)
                .commit();
            return true;
        });

        if (savedInstanceState == null) {
            bottomNav.setSelectedItemId(R.id.nav_home);
        }
    }
}
