package in.farm2fork.app.activities;

import android.content.Intent;
import android.os.Bundle;
import android.text.TextUtils;
import android.util.Patterns;
import android.view.View;
import android.widget.ArrayAdapter;
import android.widget.Button;
import android.widget.EditText;
import android.widget.Spinner;
import android.widget.TextView;
import androidx.appcompat.app.AppCompatActivity;
import in.farm2fork.app.MainActivity;
import in.farm2fork.app.R;
import in.farm2fork.app.database.SessionManager;
import in.farm2fork.app.models.User;

public class AuthActivity extends AppCompatActivity {
    private EditText emailInput, phoneInput, passwordInput, otpInput;
    private Spinner roleSpinner;
    private TextView errorText;
    private SessionManager session;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        super.onCreate(savedInstanceState);
        setContentView(R.layout.activity_auth);
        session = new SessionManager(this);

        emailInput = findViewById(R.id.emailInput);
        phoneInput = findViewById(R.id.phoneInput);
        passwordInput = findViewById(R.id.passwordInput);
        otpInput = findViewById(R.id.otpInput);
        roleSpinner = findViewById(R.id.roleSpinner);
        errorText = findViewById(R.id.authErrorText);

        String[] roles = {"farmer", "aggregator", "buyer", "admin"};
        ArrayAdapter<String> adapter = new ArrayAdapter<>(this, android.R.layout.simple_spinner_dropdown_item, roles);
        roleSpinner.setAdapter(adapter);

        Button btnSignIn = findViewById(R.id.btnSignIn);
        Button btnRegister = findViewById(R.id.btnRegister);
        Button btnSendOtp = findViewById(R.id.btnSendOtp);

        btnSignIn.setOnClickListener(v -> handleAuth(false));
        btnRegister.setOnClickListener(v -> handleAuth(true));
        btnSendOtp.setOnClickListener(v -> {
            String phone = phoneInput.getText().toString().trim();
            if (phone.length() < 10) {
                showError("Enter a valid 10-digit phone number for OTP.");
                return;
            }
            otpInput.setVisibility(View.VISIBLE);
            errorText.setVisibility(View.GONE);
        });
    }

    private void handleAuth(boolean isRegister) {
        String email = emailInput.getText().toString().trim();
        String password = passwordInput.getText().toString().trim();
        String phone = phoneInput.getText().toString().trim();
        String role = String.valueOf(roleSpinner.getSelectedItem());

        if (TextUtils.isEmpty(email) || !Patterns.EMAIL_ADDRESS.matcher(email).matches()) {
            showError("Please enter a valid email address.");
            return;
        }
        if (password.length() < 6) {
            showError("Password must be at least 6 characters.");
            return;
        }

        String displayName = email.contains("@") ? email.substring(0, email.indexOf('@')) : "Farm2Fork User";
        User user = new User("local-" + System.currentTimeMillis(), displayName, email, phone, role, "Hyderabad", "Telangana");
        session.saveSession("session-" + role, user);

        startActivity(new Intent(this, MainActivity.class));
        finish();
    }

    private void showError(String msg) {
        errorText.setText(msg);
        errorText.setVisibility(View.VISIBLE);
    }
}
