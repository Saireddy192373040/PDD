package in.farm2fork.app.network;

import java.util.concurrent.TimeUnit;
import okhttp3.OkHttpClient;
import retrofit2.Retrofit;
import retrofit2.converter.gson.GsonConverterFactory;

public final class RetrofitClient {
    private static Retrofit retrofit;

    private RetrofitClient() {}

    public static SupabaseApiService getService(String baseUrl) {
        String normalized = (baseUrl != null && baseUrl.startsWith("http"))
            ? (baseUrl.endsWith("/") ? baseUrl : baseUrl + "/")
            : "https://example.supabase.co/";

        if (retrofit == null || !retrofit.baseUrl().toString().equals(normalized)) {
            OkHttpClient client = new OkHttpClient.Builder()
                .connectTimeout(15, TimeUnit.SECONDS)
                .readTimeout(20, TimeUnit.SECONDS)
                .build();

            retrofit = new Retrofit.Builder()
                .baseUrl(normalized)
                .client(client)
                .addConverterFactory(GsonConverterFactory.create())
                .build();
        }
        return retrofit.create(SupabaseApiService.class);
    }
}
