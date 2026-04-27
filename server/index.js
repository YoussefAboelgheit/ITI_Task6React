const fs = require("fs");
const path = require("path");
const express = require("express");
const cors = require("cors");
const { v4: uuidv4 } = require("uuid");
const { products: initialProducts } = require("./data.json");

const dataPath = path.join(__dirname, "data.json");
let products = [...initialProducts];
const app = express();
const PORT = 3001;

const saveProducts = () => {
    fs.writeFileSync(dataPath, JSON.stringify({ products }, null, 2));
};

app.use(cors());
app.use(express.json());

app.get("/", (req, res) => {
    res.json({ message: "Product API is running. Use /products for the product list." });
});

// GET all products
app.get("/products", (req, res) => {
    res.json(products);
});

// GET single product by id
app.get("/products/:id", (req, res) => {
    const product = products.find((p) => p.id === req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.json(product);
});

// POST add new product
app.post("/products", (req, res) => {
    const { name, price } = req.body;
    if (!name || name.trim() === "" || price === undefined || price === "") {
        return res.status(400).json({ message: "Name and price are required" });
    }
    const newProduct = { id: uuidv4(), name: name.trim(), price: Number(price) };
    products.push(newProduct);
    try {
        saveProducts();
        res.status(201).json(newProduct);
    } catch (error) {
        console.error("Failed to save new product:", error);
        res.status(500).json({ message: "Could not save product" });
    }
});

// PUT update product
app.put("/products/:id", (req, res) => {
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Product not found" });
    const { name, price } = req.body;
    if (!name || name.trim() === "" || price === undefined || price === "") {
        return res.status(400).json({ message: "Name and price are required" });
    }
    products[index] = { ...products[index], name: name.trim(), price: Number(price) };
    try {
        saveProducts();
        res.json(products[index]);
    } catch (error) {
        console.error("Failed to save updated product:", error);
        res.status(500).json({ message: "Could not save product" });
    }
});

// DELETE product
app.delete("/products/:id", (req, res) => {
    const index = products.findIndex((p) => p.id === req.params.id);
    if (index === -1) return res.status(404).json({ message: "Product not found" });
    products.splice(index, 1);
    try {
        saveProducts();
        res.json({ message: "Product deleted successfully" });
    } catch (error) {
        console.error("Failed to save deleted product:", error);
        res.status(500).json({ message: "Could not delete product" });
    }
});

app.listen(PORT, () => {
    console.log(`✅ Server running at http://localhost:${PORT}`);
});