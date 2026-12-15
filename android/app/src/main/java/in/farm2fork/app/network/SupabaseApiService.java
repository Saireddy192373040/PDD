package in.farm2fork.app.network;

import com.google.gson.JsonObject;
import in.farm2fork.app.models.MarketPrice;
import in.farm2fork.app.models.Product;
import java.util.List;
import retrofit2.Call;
import retrofit2.http.Body;
import retrofit2.http.GET;
import retrofit2.http.Header;
import retrofit2.http.POST;
import retrofit2.http.Query;

public interface SupabaseApiService {
    @POST("auth/v1/token?grant_type=password")
    Call<JsonObject> signInWithPassword(
        @Header("apikey") String apiKey,
        @Body JsonObject credentials
    );

    @POST("auth/v1/signup")
    Call<JsonObject> signUp(
        @Header("apikey") String apiKey,
        @Body JsonObject payload
    );

    @POST("auth/v1/otp")
    Call<JsonObject> sendOtp(
        @Header("apikey") String apiKey,
        @Body JsonObject payload
    );

    @POST("auth/v1/verify")
    Call<JsonObject> verifyOtp(
        @Header("apikey") String apiKey,
        @Body JsonObject payload
    );

    @GET("rest/v1/products?select=*")
    Call<List<Product>> getProducts(
        @Header("apikey") String apiKey,
        @Header("Authorization") String bearerToken
    );

    @POST("rest/v1/products")
    Call<List<Product>> createProduct(
        @Header("apikey") String apiKey,
        @Header("Authorization") String bearerToken,
        @Body Product product
    );

    @GET("rest/v1/market_prices?select=*")
    Call<List<MarketPrice>> getMarketPrices(
        @Header("apikey") String apiKey,
        @Header("Authorization") String bearerToken,
        @Query("limit") int limit
    );
}
