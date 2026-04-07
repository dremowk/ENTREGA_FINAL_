// routes/carts.router.js
import { Router } from "express";
import CartManager from "../managers/CartManager.js";

const router = Router();
const cartManager = new CartManager();

// ─── POST /api/carts ──────────────────────────────────────────────────────────
// Crear un nuevo carrito vacío
router.post("/", async (req, res) => {
  try {
    const newCart = await cartManager.createCart();
    return res.status(201).json({ status: "success", payload: newCart });
  } catch (error) {
    return res.status(500).json({ status: "error", message: error.message });
  }
});

// ─── GET /api/carts/:cid ──────────────────────────────────────────────────────
// Obtener carrito por ID con productos populados (datos completos)
router.get("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await cartManager.getCartById(cid);
    return res.status(200).json({ status: "success", payload: cart });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

// ─── POST /api/carts/:cid/products/:pid ───────────────────────────────────────
// Agregar un producto al carrito (o incrementar cantidad si ya existe)
router.post("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = await cartManager.addProductToCart(cid, pid);
    return res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    return res.status(400).json({ status: "error", message: error.message });
  }
});

// ─── DELETE /api/carts/:cid/products/:pid ─────────────────────────────────────
// Eliminar un producto específico del carrito
router.delete("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const updatedCart = await cartManager.removeProductFromCart(cid, pid);
    return res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

// ─── PUT /api/carts/:cid ──────────────────────────────────────────────────────
// Actualizar el carrito completo con un nuevo array de productos
// Body: [{ product: "id", quantity: n }, ...]
router.put("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const { products } = req.body;

    if (!Array.isArray(products)) {
      return res.status(400).json({
        status: "error",
        message: "El body debe contener un array 'products'",
      });
    }

    const updatedCart = await cartManager.updateCart(cid, products);
    return res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    return res.status(400).json({ status: "error", message: error.message });
  }
});

// ─── PUT /api/carts/:cid/products/:pid ───────────────────────────────────────
// Actualizar SOLO la cantidad de un producto en el carrito
// Body: { quantity: n }
router.put("/:cid/products/:pid", async (req, res) => {
  try {
    const { cid, pid } = req.params;
    const { quantity } = req.body;

    if (!quantity || quantity < 1) {
      return res.status(400).json({
        status: "error",
        message: "La cantidad debe ser un número mayor a 0",
      });
    }

    const updatedCart = await cartManager.updateProductQuantity(cid, pid, quantity);
    return res.status(200).json({ status: "success", payload: updatedCart });
  } catch (error) {
    return res.status(400).json({ status: "error", message: error.message });
  }
});

// ─── DELETE /api/carts/:cid ───────────────────────────────────────────────────
// Vaciar el carrito (eliminar TODOS los productos)
router.delete("/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const clearedCart = await cartManager.clearCart(cid);
    return res.status(200).json({
      status: "success",
      message: "Carrito vaciado correctamente",
      payload: clearedCart,
    });
  } catch (error) {
    return res.status(404).json({ status: "error", message: error.message });
  }
});

export default router;
