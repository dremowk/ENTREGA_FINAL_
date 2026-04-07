// routes/products.router.js
import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";

const router = Router();
const productManager = new ProductManager();

// ─── GET /api/products ────────────────────────────────────────────────────────
// Query params opcionales: limit, page, sort (asc/desc), query (categoría o status)
router.get("/", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const result = await productManager.getProducts({ limit, page, sort, query });

    if (result.status === "error") {
      return res.status(500).json(result);
    }

    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
});

// ─── GET /api/products/:pid ───────────────────────────────────────────────────
router.get("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getProductById(pid);
    return res.status(200).json({ status: "success", payload: product });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

// ─── POST /api/products ───────────────────────────────────────────────────────
router.post("/", async (req, res) => {
  try {
    const { title, description, code, price, status, stock, category, thumbnails } = req.body;

    const newProduct = await productManager.addProduct({
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails,
    });

    // Emitir evento de socket para actualizar lista en tiempo real
    req.io.emit("productAdded", newProduct);

    return res.status(201).json({ status: "success", payload: newProduct });
  } catch (error) {
    return res.status(400).json({ status: "error", message: error.message });
  }
});

// ─── PUT /api/products/:pid ───────────────────────────────────────────────────
router.put("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const updateData = req.body;

    const updatedProduct = await productManager.updateProduct(pid, updateData);

    req.io.emit("productUpdated", updatedProduct);

    return res.status(200).json({ status: "success", payload: updatedProduct });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

// ─── DELETE /api/products/:pid ────────────────────────────────────────────────
router.delete("/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const deleted = await productManager.deleteProduct(pid);

    req.io.emit("productDeleted", { id: pid });

    return res.status(200).json({ status: "success", payload: deleted });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
