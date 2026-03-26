const express = require("express");
const path = require("path");
const mongoose = require("mongoose");
require("dotenv").config();

const app = express();

app.use(express.json());
app.use(express.static(path.join(__dirname, "../client")));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
  })
  .catch((err) => {
    console.log("MongoDB error:", err);
  });

const Product = mongoose.model("Product", {
  name: String,
  price: Number,
  description: String,
  imageUrl: String
});

const Order = mongoose.model("Order", {
  productName: String,
  amount: Number,
  status: String,
  paymentMethod: String,
  createdAt: String
});

app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "../client/index.html"));
});

app.get("/api/products", async (req, res) => {
  try {
    const list = await Product.find();
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch products" });
  }
});

app.get("/api/products/search", async (req, res) => {
  const q = req.query.q || "";

  try {
    const result = await Product.find({
      name: { $regex: q, $options: "i" }
    });
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: "Search error" });
  }
});

app.post("/api/products", async (req, res) => {
  const { name, price, description, imageUrl } = req.body;

  if (!name || !price) {
    return res.status(400).json({ message: "Name and price are required" });
  }

  try {
    const p = new Product({
      name: name,
      price: Number(price),
      description: description,
      imageUrl: imageUrl
    });

    await p.save();
    res.json(p);
  } catch (err) {
    res.status(500).json({ message: "Failed to add product" });
  }
});

app.delete("/api/products/:id", async (req, res) => {
  try {
    await Product.findByIdAndDelete(req.params.id);
    res.json({ message: "Product deleted" });
  } catch (err) {
    res.status(500).json({ message: "Delete error" });
  }
});

app.post("/api/orders", async (req, res) => {
  const { productId } = req.body;

  try {
    const product = await Product.findById(productId);

    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    const order = new Order({
      productName: product.name,
      amount: product.price,
      status: "Paid",
      paymentMethod: "PayPal Sandbox",
      createdAt: new Date().toLocaleString()
    });

    await order.save();
    res.json(order);
  } catch (err) {
    res.status(500).json({ message: "Order error" });
  }
});

app.get("/api/orders", async (req, res) => {
  try {
    const orders = await Order.find();
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch orders" });
  }
});

const PORT = 5000;

app.listen(PORT, () => {
  console.log("Server running on port", PORT);
});