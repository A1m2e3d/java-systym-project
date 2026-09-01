package com.temu.romania.service;

import com.temu.romania.entity.Product;
import com.temu.romania.repository.ProductRepository;
import com.google.gson.JsonArray;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import okhttp3.OkHttpClient;
import okhttp3.Request;
import okhttp3.Response;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.io.IOException;

    @Service
    public class ProductService {

        @Autowired
        private ProductRepository productRepository;

        private String apikey = "Bearer hw_live_oj5T6KSfrvic-ibXj2zg5YENvsvVpPosozN8TXQxP-w";

        public void fetchAndSaveProductsFromHertwill() {
            productRepository.deleteAll();

            OkHttpClient client = new OkHttpClient();
            Request request = new Request.Builder()
                    .url("https://api.hertwill.com/v1/products")
                    .get()
                    .addHeader("Authorization", apikey)
                    .addHeader("Content-Type", "application/json")
                    .build();

            try {
                Response response = client.newCall(request).execute();
                if (response.isSuccessful() && response.body() != null) {
                    String jsonResponse = response.body().string();
                    System.out.println("Hertwill JSON Response: " + jsonResponse);

                    parseAndSaveProducts(jsonResponse);
                } else {
                    System.out.println("فشل الطلب، رقم الخطأ: " + response.code());
                }
            } catch (IOException e) {
                System.out.println("خطأ أثناء الاتصال: " + e.getMessage());
                e.printStackTrace();
            }
        }

        private void parseAndSaveProducts(String jsonResponse) {
            try {
                JsonObject jsonObject = JsonParser.parseString(jsonResponse).getAsJsonObject();
                JsonArray dataArray = jsonObject.getAsJsonArray("data");

                if (dataArray != null) {
                    System.out.println("DEBUG PRODUCT JSON: " + dataArray.get(0).toString());

                    for (int i = 0; i < dataArray.size(); i++) {
                        JsonObject productJson = dataArray.get(i).getAsJsonObject();

                        Long longID = productJson.has("id") && !productJson.get("id").isJsonNull()
                                ? productJson.get("id").getAsLong()
                                : 0L;

                        String name = productJson.has("name") && !productJson.get("name").isJsonNull()
                                ? productJson.get("name").getAsString()
                                : "";

                        String description = productJson.has("description") && !productJson.get("description").isJsonNull()
                                ? productJson.get("description").getAsString()
                                : "";

                        Double price = productJson.has("price") && !productJson.get("price").isJsonNull()
                                ? productJson.get("price").getAsDouble()
                                : 0.0;

                        // استخراج الكمية لمنع ظهورها صفرية
                        Integer stockQuantity = productJson.has("stock") && !productJson.get("stock").isJsonNull()
                                ? productJson.get("stock").getAsInt()
                                : (productJson.has("quantity") && !productJson.get("quantity").isJsonNull()
                                   ? productJson.get("quantity").getAsInt()
                                   : 0);

                        // استخراج رابط الصورة النصي متطابقاً مع كلاس Product
                        String imageUrl = productJson.has("image") && !productJson.get("image").isJsonNull()
                                ? productJson.get("image").getAsString()
                                : "";

                        Product product = new Product();
                        product.setId(longID);
                        product.setName(name);
                        product.setDescription(description);
                        product.setPrice(price);
                        product.setStockQuantity(stockQuantity);
                        product.setImage(imageUrl); // التعديل الصحيح هنا لتتوافق مع setImage في Product

                        productRepository.save(product);
                    }
                    System.out.println("Products fetched and saved successfully!");
                }
            } catch (Exception e) {
                System.out.println("خطأ أثناء تحليل البيانات: " + e.getMessage());
                e.printStackTrace();
            }
        }
    }
