// lib/products.mo
// Domain logic for the product catalog.
// This module handles all product-related business logic:
// - CRUD operations on products
// - Search and filter functionality
// - Category management
// - Seeding initial example data

import List "mo:core/List";
import Time "mo:core/Time";
import Types "../types/products";
import Common "../types/common";

module {

  // ── Helpers ───────────────────────────────────────────────────────────────

  // Returns all products in the catalog as an immutable array.
  // We convert the internal mutable List to an immutable array for the API boundary.
  public func listAll(products : List.List<Types.Product>) : [Types.Product] {
    products.toArray()
  };

  // Returns a single product by its ID, or null if not found.
  // Uses find() with a predicate that matches the target ID.
  public func getById(products : List.List<Types.Product>, id : Common.ProductId) : ?Types.Product {
    products.find(func(p) { p.id == id })
  };

  // Searches products whose name or description contains the keyword (case-insensitive).
  // toLower() is used so "laptop" matches "Laptop" or "LAPTOP".
  public func searchByKeyword(products : List.List<Types.Product>, keyword : Text) : [Types.Product] {
    let lower = keyword.toLower();
    products.filter(func(p) {
      p.name.toLower().contains(#text lower) or
      p.description.toLower().contains(#text lower)
    }).toArray()
  };

  // Filters products by category (exact match, case-insensitive).
  public func filterByCategory(products : List.List<Types.Product>, category : Common.Category) : [Types.Product] {
    let lower = category.toLower();
    products.filter(func(p) { p.category.toLower() == lower }).toArray()
  };

  // Adds a new product and returns it with its generated ID and timestamp.
  // The caller provides a nextId counter — this function does NOT mutate it;
  // the mixin is responsible for incrementing it after calling this.
  public func add(
    products : List.List<Types.Product>,
    nextId : Nat,
    input : Types.ProductInput,
    now : Int,
  ) : Types.Product {
    let product : Types.Product = {
      id          = nextId;
      name        = input.name;
      category    = input.category;
      price       = input.price;
      description = input.description;
      rating      = input.rating;
      image       = input.image;
      features    = input.features;
      createdAt   = now;
    };
    products.add(product);
    product
  };

  // Updates an existing product by ID.
  // Returns #ok with the updated product, or #err if the ID was not found.
  // Uses mapInPlace so we only touch the matching record.
  public func update(
    products : List.List<Types.Product>,
    id : Common.ProductId,
    input : Types.ProductInput,
  ) : Types.ProductResult {
    // Check that the product exists first
    switch (products.find(func(p) { p.id == id })) {
      case null { #err("Product with id " # id.toText() # " not found") };
      case (?existing) {
        // Build the updated record using record spread (keep id and createdAt)
        let updated : Types.Product = {
          existing with
          name        = input.name;
          category    = input.category;
          price       = input.price;
          description = input.description;
          rating      = input.rating;
          image       = input.image;
          features    = input.features;
        };
        // Replace in-place — touches only the matching element
        products.mapInPlace(func(p) {
          if (p.id == id) { updated } else { p }
        });
        #ok(updated)
      };
    }
  };

  // Deletes a product by ID using filter to keep everything except the target.
  // Returns true if the size shrank (product was found and removed).
  public func delete(products : List.List<Types.Product>, id : Common.ProductId) : Bool {
    let sizeBefore = products.size();
    // retain only products whose id does NOT match
    products.mapInPlace(func(p) { p }); // no-op to ensure we can call filter
    let filtered = products.filter(func(p) { p.id != id });
    // Clear the list and re-populate from filtered results
    products.clear();
    products.addAll(filtered.values());
    products.size() < sizeBefore
  };

  // ── Category management ───────────────────────────────────────────────────

  // Adds a new category to the list, but only if it doesn't already exist.
  public func addCategory(categories : List.List<Common.Category>, name : Common.Category) : () {
    let lower = name.toLower();
    // Only add if no existing category matches (case-insensitive)
    let exists = categories.any(func(c) { c.toLower() == lower });
    if (not exists) {
      categories.add(name)
    }
  };

  // Removes a category from the list by name (case-insensitive).
  public func removeCategory(categories : List.List<Common.Category>, name : Common.Category) : () {
    let lower = name.toLower();
    let filtered = categories.filter(func(c) { c.toLower() != lower });
    categories.clear();
    categories.addAll(filtered.values())
  };

  // Returns all available categories as an immutable array.
  public func listCategories(categories : List.List<Common.Category>) : [Common.Category] {
    categories.toArray()
  };

  // ── Data Seeding ──────────────────────────────────────────────────────────

  // Seeds the product list with 15 example products across all 6 categories.
  // Returns the next available product ID after seeding.
  // Called once on actor initialisation via the init expression in main.mo.
  public func seedProducts(products : List.List<Types.Product>, nextId : Nat) : Nat {
    // Seed timestamp: use 0 for seeded products (they were "always there")
    let t : Int = 0;

    // Helper to build and insert a product
    var id = nextId;

    // ── Electronics ───────────────────────────────────────────────────────

    products.add({
      id = id; name = "Sony WH-1000XM5 Headphones";
      category = "Electronics";
      price = 24990;
      description = "Industry-leading noise cancelling wireless headphones with up to 30-hour battery life and exceptional sound quality.";
      rating = 4.8;
      image = "https://via.placeholder.com/400x300?text=Sony+Headphones";
      features = ["Active Noise Cancellation", "30-hour battery", "Touch sensor controls", "Multipoint connection", "Foldable design"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "boAt Airdopes 141 TWS Earbuds";
      category = "Electronics";
      price = 1299;
      description = "True wireless earbuds with 42 hours total playback, ENx™ technology for clear calls, and a stylish design.";
      rating = 4.2;
      image = "https://via.placeholder.com/400x300?text=boAt+Earbuds";
      features = ["42-hour total playback", "ENx call clarity", "BEAST mode low latency", "IPX4 water resistant", "Voice assistant support"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Mi Smart Speaker";
      category = "Electronics";
      price = 3499;
      description = "Smart speaker with Google Assistant, 360° sound, and a sleek fabric design perfect for Indian homes.";
      rating = 4.0;
      image = "https://via.placeholder.com/400x300?text=Mi+Smart+Speaker";
      features = ["Google Assistant built-in", "360-degree sound", "Wi-Fi & Bluetooth", "Hands-free control", "Compatible with smart home devices"];
      createdAt = t;
    });
    id += 1;

    // ── Laptops ───────────────────────────────────────────────────────────

    products.add({
      id = id; name = "HP Pavilion 15 Laptop";
      category = "Laptops";
      price = 54990;
      description = "Powerful student laptop with Intel Core i5, 8GB RAM, and 512GB SSD. Great for coding, projects, and multimedia.";
      rating = 4.5;
      image = "https://via.placeholder.com/400x300?text=HP+Pavilion+15";
      features = ["Intel Core i5-12th Gen", "8GB DDR4 RAM", "512GB NVMe SSD", "Full HD IPS display", "Backlit keyboard"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Lenovo IdeaPad Slim 3";
      category = "Laptops";
      price = 39990;
      description = "Budget-friendly slim laptop ideal for everyday tasks, browsing, and light coding — great for BCA students.";
      rating = 4.3;
      image = "https://via.placeholder.com/400x300?text=Lenovo+IdeaPad+Slim+3";
      features = ["AMD Ryzen 5 5500U", "8GB RAM", "256GB SSD", "15.6-inch FHD display", "Up to 7-hour battery"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "ASUS TUF Gaming F15";
      category = "Laptops";
      price = 72990;
      description = "Gaming laptop with NVIDIA RTX 3050 GPU, 144Hz display, and military-grade durability. Built for gamers and creators.";
      rating = 4.6;
      image = "https://via.placeholder.com/400x300?text=ASUS+TUF+Gaming+F15";
      features = ["Intel Core i5-11400H", "NVIDIA RTX 3050 4GB", "144Hz FHD display", "8GB + 512GB SSD", "MIL-STD-810H certified"];
      createdAt = t;
    });
    id += 1;

    // ── Smartphones ───────────────────────────────────────────────────────

    products.add({
      id = id; name = "Redmi Note 12";
      category = "Smartphones";
      price = 13999;
      description = "Budget smartphone with 50MP triple camera, AMOLED display, and 5000mAh battery — best value under ₹15000.";
      rating = 4.4;
      image = "https://via.placeholder.com/400x300?text=Redmi+Note+12";
      features = ["50MP triple camera", "6.67-inch AMOLED 120Hz", "5000mAh battery", "33W fast charging", "Snapdragon 685"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Samsung Galaxy M34 5G";
      category = "Smartphones";
      price = 18999;
      description = "5G smartphone with a massive 6000mAh battery and 50MP triple camera. Perfect for heavy users.";
      rating = 4.3;
      image = "https://via.placeholder.com/400x300?text=Samsung+Galaxy+M34+5G";
      features = ["5G connectivity", "6000mAh battery", "50MP triple camera", "6.5-inch FHD+ sAMOLED", "Exynos 1280 processor"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "OnePlus Nord CE 3 Lite";
      category = "Smartphones";
      price = 19999;
      description = "Fast-charging 5G phone with a 108MP camera and 67W SUPERVOOC charging. Great all-rounder under ₹20000.";
      rating = 4.2;
      image = "https://via.placeholder.com/400x300?text=OnePlus+Nord+CE+3+Lite";
      features = ["108MP primary camera", "67W SUPERVOOC charging", "5G ready", "6.72-inch 120Hz LCD", "5000mAh battery"];
      createdAt = t;
    });
    id += 1;

    // ── Fashion ───────────────────────────────────────────────────────────

    products.add({
      id = id; name = "Levi's Men's Slim Fit Jeans";
      category = "Fashion";
      price = 2499;
      description = "Classic slim-fit denim jeans by Levi's — durable, stylish, and perfect for college and casual wear.";
      rating = 4.5;
      image = "https://via.placeholder.com/400x300?text=Levis+Slim+Fit+Jeans";
      features = ["Slim fit cut", "Premium denim fabric", "5-pocket design", "Available in multiple colours", "Machine washable"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Allen Solly Formal Shirt";
      category = "Fashion";
      price = 1299;
      description = "Smart formal shirt ideal for interviews and office wear. Wrinkle-resistant fabric keeps you looking sharp all day.";
      rating = 4.3;
      image = "https://via.placeholder.com/400x300?text=Allen+Solly+Formal+Shirt";
      features = ["Wrinkle-resistant", "Regular fit", "100% cotton", "Spread collar", "Multiple solid colours"];
      createdAt = t;
    });
    id += 1;

    // ── Shoes ─────────────────────────────────────────────────────────────

    products.add({
      id = id; name = "Nike Air Max 270";
      category = "Shoes";
      price = 9995;
      description = "Iconic Nike sneakers with MAX Air cushioning for all-day comfort. A must-have for style and sport.";
      rating = 4.7;
      image = "https://via.placeholder.com/400x300?text=Nike+Air+Max+270";
      features = ["MAX Air heel unit", "Mesh upper for breathability", "Foam midsole", "Rubber outsole grip", "Unisex sizing"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Bata Power Running Shoes";
      category = "Shoes";
      price = 1799;
      description = "Lightweight running shoes with extra cushioning — affordable and comfortable for daily workouts.";
      rating = 4.0;
      image = "https://via.placeholder.com/400x300?text=Bata+Power+Running+Shoes";
      features = ["Lightweight design", "EVA cushioned insole", "Anti-slip rubber outsole", "Mesh upper", "Available in wide sizes"];
      createdAt = t;
    });
    id += 1;

    // ── Accessories ───────────────────────────────────────────────────────

    products.add({
      id = id; name = "Fossil Gen 6 Smartwatch";
      category = "Accessories";
      price = 22995;
      description = "Premium smartwatch with Wear OS, heart rate monitoring, GPS, and a classic stainless steel design.";
      rating = 4.5;
      image = "https://via.placeholder.com/400x300?text=Fossil+Gen+6+Smartwatch";
      features = ["Wear OS by Google", "Heart rate & SpO2 monitor", "GPS tracking", "Stainless steel case", "3-day battery"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Wildcraft 30L Hiking Backpack";
      category = "Accessories";
      price = 1799;
      description = "Durable 30-litre backpack perfect for college, travel, and trekking. Water-resistant and ergonomically designed.";
      rating = 4.3;
      image = "https://via.placeholder.com/400x300?text=Wildcraft+Backpack";
      features = ["30L capacity", "Water-resistant fabric", "Padded laptop sleeve", "Ergonomic shoulder straps", "Multiple pockets"];
      createdAt = t;
    });
    id += 1;

    products.add({
      id = id; name = "Syska 10000mAh Power Bank";
      category = "Accessories";
      price = 999;
      description = "Compact and affordable power bank with dual USB output. Keep your devices charged on the go.";
      rating = 4.1;
      image = "https://via.placeholder.com/400x300?text=Syska+Power+Bank";
      features = ["10000mAh capacity", "Dual USB output", "LED charge indicator", "Compact design", "Li-Polymer battery"];
      createdAt = t;
    });
    id += 1;

    // Return the next available ID after all seeded products
    id
  };

};
