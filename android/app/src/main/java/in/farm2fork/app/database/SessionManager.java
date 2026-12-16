package in.farm2fork.app.database;

import android.content.Context;
import android.content.SharedPreferences;
import androidx.security.crypto.EncryptedSharedPreferences;
import androidx.security.crypto.MasterKey;
import in.farm2fork.app.models.User;

public class SessionManager {
    private static final String PREF_NAME = "farm2fork_secure_session";
    private final SharedPreferences prefs;

    public SessionManager(Context context) {
        SharedPreferences p;
        try {
            MasterKey key = new MasterKey.Builder(context)
                .setKeyScheme(MasterKey.KeyScheme.AES256_GCM)
                .build();
            p = EncryptedSharedPreferences.create(
                context,
                PREF_NAME,
                key,
                EncryptedSharedPreferences.PrefKeyEncryptionScheme.AES256_SIV,
                EncryptedSharedPreferences.PrefValueEncryptionScheme.AES256_GCM
            );
        } catch (Exception e) {
            p = context.getSharedPreferences(PREF_NAME + "_fallback", Context.MODE_PRIVATE);
        }
        this.prefs = p;
    }

    public void saveSession(String accessToken, User user) {
        prefs.edit()
            .putString("access_token", accessToken)
            .putString("user_id", user.id)
            .putString("user_name", user.name)
            .putString("user_email", user.email)
            .putString("user_phone", user.phone)
            .putString("user_role", user.role)
            .putString("user_district", user.district)
            .putString("user_state", user.state)
            .apply();
    }

    public boolean isLoggedIn() {
        String token = prefs.getString("access_token", null);
        return token != null && !token.isEmpty();
    }

    public String getAccessToken() {
        return prefs.getString("access_token", "");
    }

    public User getUser() {
        return new User(
            prefs.getString("user_id", ""),
            prefs.getString("user_name", "Farm2Fork User"),
            prefs.getString("user_email", ""),
            prefs.getString("user_phone", ""),
            prefs.getString("user_role", "farmer"),
            prefs.getString("user_district", "Hyderabad"),
            prefs.getString("user_state", "Telangana")
        );
    }

    public void setLanguage(String langCode) {
        prefs.edit().putString("app_lang", langCode).apply();
    }

    public String getLanguage() {
        return prefs.getString("app_lang", "en");
    }

    public void clear() {
        String lang = getLanguage();
        prefs.edit().clear().putString("app_lang", lang).apply();
    }
}
