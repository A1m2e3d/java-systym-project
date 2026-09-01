
package com.temu.romania.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.temu.romania.entity.Product;
import org.springframework.stereotype.Service;

import java.io.BufferedReader;
import java.io.InputStreamReader;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
public class HertwillService {

    private final ObjectMapper objectMapper;
    private final String EMAIL = "hassanahmed909@gmail.com";
    private final String PASSWORD = "476647mw*";
    private final String BASE_URL = "https://api.hertwill.com";

    public HertwillService(ObjectMapper objectMapper) {
        this.objectMapper = objectMapper;
    }

    // 1. تسجيل الدخول وجلب الـ Token (أساسي ولم يتم حذفه)
    public String loginAndGetToken() {
        try {
            URL url = new URL(BASE_URL + "/v1/auth/login");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setDoOutput(true);

            Map<String, String> body = new HashMap<>();
            body.put("email", EMAIL);
            body.put("password", PASSWORD);
            String jsonInputString = objectMapper.writeValueAsString(body);

            try (var os = conn.getOutputStream()) {
                byte[] input = jsonInputString.getBytes("utf-8");
                os.write(input, 0, input.length);
            }

            BufferedReader br = new BufferedReader(new InputStreamReader(
                    conn.getResponseCode() >= 400 ? conn.getErrorStream() : conn.getInputStream(), "utf-8"));

            StringBuilder response = new StringBuilder();
            String responseLine;
            while ((responseLine = br.readLine()) != null) {
                response.append(responseLine.trim());
            }

            Map<String, Object> mapRes = objectMapper.readValue(response.toString(), Map.class);
            Map<String, Object> data = (Map<String, Object>) mapRes.get("data");
            if (data != null) {
                return (String) data.get("token");
            }
        } catch (Exception e) {
            System.err.println("خطأ في تسجيل الدخول: " + e.getMessage());
        }
        return null;
    }

    // 2. جلب معرف المتجر الأول (أساسي ولم يتم حذفه)
    public Integer getFirstStoreId(String jwtToken) {
        try {
            URL url = new URL(BASE_URL + "/v1/stores");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Authorization", "Bearer " + jwtToken);

            BufferedReader br = new BufferedReader(new InputStreamReader(conn.getInputStream(), "utf-8"));
            StringBuilder response = new StringBuilder();
            String responseLine;
            while ((responseLine = br.readLine()) != null) {
                response.append(responseLine.trim());
            }

            Map<String, Object> mapRes = objectMapper.readValue(response.toString(), Map.class);
            List<Map<String, Object>> stores = (List<Map<String, Object>>) mapRes.get("data");
            if (stores != null && !stores.isEmpty()) {
                Object idObj = stores.get(0).get("id");
                if (idObj instanceof Number) {
                    return ((Number) idObj).intValue();
                }
            }
        } catch (Exception e) {
            System.err.println("خطأ في جلب معرف المتجر: " + e.getMessage());
        }
        return null;
    }

    // 3. توليد مفتاح الـ API تلقائياً (أساسي ولم يتم حذفه)
    public String generateApiKeyAutomatically(String keyName) {
        String token = loginAndGetToken();
        if (token == null) return null;

        Integer storeId = getFirstStoreId(token);
        if (storeId == null) return null;

        try {
            URL url = new URL(BASE_URL + "/v1/api-keys");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("POST");
            conn.setRequestProperty("Content-Type", "application/json");
            conn.setRequestProperty("Authorization", "Bearer " + token);
            conn.setDoOutput(true);

            Map<String, Object> body = new HashMap<>();
            body.put("store_id", storeId);
            body.put("name", keyName);
            String jsonInputString = objectMapper.writeValueAsString(body);

            try (var os = conn.getOutputStream()) {
                byte[] input = jsonInputString.getBytes("utf-8");
                os.write(input, 0, input.length);
            }

            BufferedReader br = new BufferedReader(new InputStreamReader(
                    conn.getResponseCode() >= 400 ? conn.getErrorStream() : conn.getInputStream(), "utf-8"));

            StringBuilder response = new StringBuilder();
            String responseLine;
            while ((responseLine = br.readLine()) != null) {
                response.append(responseLine.trim());
            }

            Map<String, Object> mapRes = objectMapper.readValue(response.toString(), Map.class);
            Map<String, Object> data = (Map<String, Object>) mapRes.get("data");
            if (data != null) {
                return (String) data.get("key");
            }
        } catch (Exception e) {
            System.err.println("خطأ في إنشاء مفتاح api: " + e.getMessage());
        }
        return null;
    }

    // 4. جلب المنتجات مع معالجة الصور والمخزون وطباعة البيانات الخام للفحص
    public List<Product> fetchProductsFromHertwill(String jwtToken) {
        List<Product> productList = new ArrayList<>();
        try {
            URL url = new URL(BASE_URL + "/v1/products");
            HttpURLConnection conn = (HttpURLConnection) url.openConnection();
            conn.setRequestMethod("GET");
            conn.setRequestProperty("Authorization", "Bearer " + jwtToken);
            conn.setRequestProperty("Accept", "application/json");

            int responseCode = conn.getResponseCode();
            BufferedReader br = new BufferedReader(new InputStreamReader(
                    responseCode >= 400 ? conn.getErrorStream() : conn.getInputStream(), "utf-8"));

            StringBuilder response = new StringBuilder();
            String responseLine;
            while ((responseLine = br.readLine()) != null) {
                response.append(responseLine.trim());
            }

            System.out.println("API Response Status Code: " + responseCode);

            if (responseCode >= 200 && responseCode < 300) {
                Map<String, Object> mapRes = objectMapper.readValue(response.toString(), Map.class);
                List<Map<String, Object>> rawProducts = (List<Map<String, Object>>) mapRes.get("data");

                if (rawProducts != null && !rawProducts.isEmpty()) {
                    System.out.println("Total products fetched from API: " + rawProducts.size());

                    for (Map<String, Object> raw : rawProducts) {
                        // طباعة بيانات المنتج الخام للتأكد من الأسماء والحقول
                        System.out.println("RAW PRODUCT JSON: " + raw);

                        Product product = new Product();
                        product.setName((String) raw.get("name"));
                        product.setDescription((String) raw.get("description"));

                        // جلب السعر الأساسي
                        if (raw.get("price") != null) {
                            product.setPrice(Double.valueOf(raw.get("price").toString()));
                        }

                        // معالجة الصور بدقة لضمان عدم ظهورها فارغة
                        String imageUrl = null;
                        Object imagesObj = raw.get("images");
                        if (imagesObj instanceof Map) {
                            Map<?, ?> imagesMap = (Map<?, ?>) imagesObj;
                            if (imagesMap.get("featured") != null) {
                                imageUrl = imagesMap.get("featured").toString();
                            } else if (imagesMap.get("gallery") instanceof List) {
                                List<?> galleryList = (List<?>) imagesMap.get("gallery");
                                if (!galleryList.isEmpty() && galleryList.get(0) != null) {
                                    imageUrl = galleryList.get(0).toString();
                                }
                            }
                        } else if (imagesObj instanceof List) {
                            List<?> imagesList = (List<?>) imagesObj;
                            if (!imagesList.isEmpty() && imagesList.get(0) != null) {
                                Object firstImage = imagesList.get(0);
                                if (firstImage instanceof String) {
                                    imageUrl = (String) firstImage;
                                } else if (firstImage instanceof Map) {
                                    Map<?, ?> imgMap = (Map<?, ?>) firstImage;
                                    if (imgMap.get("url") != null) {
                                        imageUrl = imgMap.get("url").toString();
                                    } else if (imgMap.get("src") != null) {
                                        imageUrl = imgMap.get("src").toString();
                                    }
                                }
                            }
                        }
                        if (imageUrl == null && raw.get("image") != null) {
                            imageUrl = raw.get("image").toString();
                        }
                        product.setImage(imageUrl);

                        // معالجة المخزون بدقة (شامل الحقول المباشرة والمتغيرات Variants / Variations)
                        int totalStock = 0;
                        if (raw.get("stock") != null) {
                            totalStock = Integer.parseInt(raw.get("stock").toString());
                        } else {
                            Object variationsObj = raw.get("variations") != null ? raw.get("variations") : raw.get("variants");
                            if (variationsObj instanceof List) {
                                List<?> variationsList = (List<?>) variationsObj;
                                for (Object varObj : variationsList) {
                                    if (varObj instanceof Map) {
                                        Map<?, ?> variantMap = (Map<?, ?>) varObj;
                                        Object qty = variantMap.get("stock") != null ? variantMap.get("stock")
                                                : variantMap.get("stock_quantity") != null ? variantMap.get("stock_quantity")
                                                  : variantMap.get("quantity");
                                        if (qty != null) {
                                            totalStock += Integer.parseInt(qty.toString());
                                        }
                                    }
                                }
                            } else {
                                if (raw.get("stock_quantity") != null) {
                                    totalStock = Integer.parseInt(raw.get("stock_quantity").toString());
                                } else if (raw.get("quantity") != null) {
                                    totalStock = Integer.parseInt(raw.get("quantity").toString());
                                }
                            }
                        }
                        product.setStockQuantity(totalStock);

                        productList.add(product);
                    }
                }
            } else {
                System.err.println("فشل جلب المنتجات، الرمز: " + responseCode);
            }
        } catch (Exception e) {
            e.printStackTrace();
        }
        return productList;
    }
}