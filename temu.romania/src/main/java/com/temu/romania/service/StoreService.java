package com.temu.romania.service;


import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonObject;
import com.google.gson.JsonParser;
import com.temu.romania.entity.Product;
import com.temu.romania.repository.ProductRepository;
import com.temu.romania.repository.UserRepository;
import com.temu.romania.entity.User;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Optional;

@Service
public class StoreService {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ProductRepository productRepository;

    public List<Product> getAllProducts() {
        return productRepository.findAll();
    }

    public Product addProduct(Product product) {
        return productRepository.save(product);
    }

    public Product updateProduct(Long id, Product productDetails) {
        Product product = productRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Product not found with id: " + id));
        product.setName(productDetails.getName());
        product.setDescription(productDetails.getDescription());
        product.setPrice(productDetails.getPrice());
        product.setStockQuantity(productDetails.getStockQuantity());
        product.setImage(productDetails.getImage());
        product.setColor(productDetails.getColor());
        product.setSize(productDetails.getSize());
        return productRepository.save(product);
    }

    public void deleteProduct(Long id) {
        productRepository.deleteById(id);
    }

    public void fetchAndSaveProductsFromHertwill() {
        System.out.println("Connecting to Hertwill API...");
        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(30))
                    .build();

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.hertwill.com/v1/products"))
                    .header("Authorization", "Bearer hw_live_oj5T6kSfrvic-ibx15")
                    .timeout(Duration.ofSeconds(30))
                    .build();

            HttpResponse<String> response = client.send(request, HttpResponse.BodyHandlers.ofString());

            System.out.println("API Response Code: " + response.statusCode());

            if (response.statusCode() == 200) {
                parseAndSaveProducts(response.body());
            } else {
                System.err.println("Failed to fetch products. Status Code: " + response.statusCode());
            }
        } catch (Exception e) {
            System.err.println("Error during API request: " + e.getMessage());
        }
    }

    private void parseAndSaveProducts(String jsonResponse) {
        try {
            if (jsonResponse == null || jsonResponse.isEmpty()) return;

            JsonElement rootElement = JsonParser.parseString(jsonResponse);
            JsonArray dataArray = null;

            if (rootElement != null && rootElement.isJsonArray()) {
                dataArray = rootElement.getAsJsonArray();
            } else if (rootElement != null && rootElement.isJsonObject()) {
                JsonObject jsonObject = rootElement.getAsJsonObject();
                if (jsonObject.has("data") && jsonObject.get("data").isJsonArray()) {
                    dataArray = jsonObject.getAsJsonArray("data");
                }
            }

            if (dataArray == null) {
                System.err.println("Data array is null or empty.");
                return;
            }

            System.out.println("Processing " + dataArray.size() + " products...");

            int savedCount = 0;
            for (JsonElement element : dataArray) {
                try {
                    if (element == null || !element.isJsonObject()) continue;
                    JsonObject productJson = element.getAsJsonObject();

                    Long id = (productJson.has("id") && !productJson.get("id").isJsonNull()) ? productJson.get("id").getAsLong() : null;
                    if (id == null) continue;

                    String name = (productJson.has("name") && !productJson.get("name").isJsonNull()) ? productJson.get("name").getAsString() : "No Name";

                    String description = "";
                    if (productJson.has("description") && !productJson.get("description").isJsonNull()) {
                        String descStr = productJson.get("description").getAsString();
                        if (descStr != null && !descStr.isEmpty()) {
                            description = descStr.length() > 250 ? descStr.substring(0, 250) : descStr;
                        }
                    }

                    // جلب السعر بنفس طريقتك الأصلية
                    Double price = 75.00;
                    if (productJson.has("price") && !productJson.get("price").isJsonNull()) {
                        try {
                            price = productJson.get("price").getAsDouble();
                        } catch (Exception ignored) {}
                    }

                    // جلب المخزون بنفس طريقتك الأصلية
                    Integer stockQuantity = 25;
                    String[] stockKeys = {"stock_quantity", "stock", "quantity", "inventory"};
                    boolean stockFound = false;

                    for (String key : stockKeys) {
                        if (productJson.has(key) && !productJson.get(key).isJsonNull()) {
                            try {
                                stockQuantity = productJson.get(key).getAsInt();
                                stockFound = true;
                                break;
                            } catch (Exception e) {
                                try {
                                    stockQuantity = Integer.parseInt(productJson.get(key).getAsString());
                                    stockFound = true;
                                    break;
                                } catch (Exception ignored) {}
                            }
                        }
                    }

                    // البحث الشامل عن اللون (يدعم عدة أسماء محتملة في الـ API)
                    String color = null;
                    String[] colorKeys = {"color", "colour", "shade", "variant_color"};
                    for (String key : colorKeys) {
                        if (productJson.has(key) && !productJson.get(key).isJsonNull()) {
                            color = productJson.get("color").getAsString();
                            break;
                        }
                    }

                    // البحث الشامل عن المقاس (يدعم عدة أسماء محتملة في الـ API)
                    String size = null;
                    String[] sizeKeys = {"size", "dimension", "sizes", "variant_size"};
                    for (String key : sizeKeys) {
                        if (productJson.has(key) && !productJson.get(key).isJsonNull()) {
                            size = productJson.get("size").getAsString();
                            break;
                        }
                    }

                    // التعامل مع الـ variants لاستخراج المخزون، اللون، والمقاس بدقة
                    if (!stockFound || color == null || size == null) {
                        if (productJson.has("variants") && !productJson.get("variants").isJsonNull()) {
                            try {
                                JsonElement variantsEl = productJson.get("variants");
                                if (variantsEl.isJsonArray() && variantsEl.getAsJsonArray().size() > 0) {
                                    JsonObject firstVariant = variantsEl.getAsJsonArray().get(0).getAsJsonObject();

                                    if (!stockFound) {
                                        for (String key : stockKeys) {
                                            if (firstVariant.has(key) && !firstVariant.get(key).isJsonNull()) {
                                                stockQuantity = firstVariant.get(key).getAsInt();
                                                break;
                                            }
                                        }
                                    }

                                    if (color == null) {
                                        for (String key : colorKeys) {
                                            if (firstVariant.has(key) && !firstVariant.get(key).isJsonNull()) {
                                                color = firstVariant.get(key).getAsString();
                                                break;
                                            }
                                        }
                                    }

                                    if (size == null) {
                                        for (String key : sizeKeys) {
                                            if (firstVariant.has(key) && !firstVariant.get(key).isJsonNull()) {
                                                size = firstVariant.get(key).getAsString();
                                                break;
                                            }
                                        }
                                    }

                                    // فحص الحقول المدمجة مثل title أو option إذا وجدفت
                                    if (color == null && firstVariant.has("title") && !firstVariant.get("title").isJsonNull()) {
                                        color = firstVariant.get("title").getAsString();
                                    }
                                }
                            } catch (Exception ignored) {}
                        }
                    }

                    // جلب الصور بنفس طريقتك الأصلية تماماً
                    String image = "https://images.unsplash.com/photo-1578985545062-69928b1d9587";
                    if (productJson.has("images") && !productJson.get("images").isJsonNull()) {
                        JsonElement imgElement = productJson.get("images");
                        if (imgElement != null && imgElement.isJsonObject()) {
                            JsonObject imgObj = imgElement.getAsJsonObject();
                            if (imgObj.has("featured") && !imgObj.get("featured").isJsonNull()) {
                                String feat = imgObj.get("featured").getAsString();
                                if (feat != null && !feat.isEmpty()) {
                                    image = feat;
                                }
                            }
                        } else if (imgElement != null && imgElement.isJsonPrimitive()) {
                            String prim = imgElement.getAsString();
                            if (prim != null && !prim.isEmpty()) {
                                image = prim;
                            }
                        }
                    }

                    Optional<Product> existingProductOpt = productRepository.findById(id);
                    Product product;
                    if (existingProductOpt.isPresent()) {
                        product = existingProductOpt.get();
                        product.setName(name);
                        product.setDescription(description);
                        product.setPrice(price);
                        product.setStockQuantity(stockQuantity);
                        product.setColor(color);
                        product.setSize(size);
                        if (image != null && !image.isEmpty()) {
                            product.setImage(image);
                        }
                    } else {
                        product = new Product();
                        product.setName(name);
                        product.setDescription(description);
                        product.setPrice(price);
                        product.setStockQuantity(stockQuantity);
                        product.setColor(color);
                        product.setSize(size);
                        if (image != null && !image.isEmpty()) {
                            product.setImage(image);
                        }
                    }

                    productRepository.save(product);
                    savedCount++;

                } catch (Exception e) {
                    System.err.println("Error parsing individual product: " + e.getMessage());
                }
            }

            System.out.println("Successfully processed and saved " + savedCount + " products.");

        } catch (Exception e) {
            e.printStackTrace();
        }
    }

    public double calculateDiscountedPrice(double originalPrice, int customerPoints) {
        if (customerPoints >= 250) {
            return originalPrice * 0.85;
        }
        return originalPrice;
    }

    public boolean updatePassword(String email, String newPassword) {
        User user = userRepository.findByEmail(email);
        if (user == null) {
            return false;
        }
        user.setPassword(newPassword);
        userRepository.save(user);
        return true;
    }
}