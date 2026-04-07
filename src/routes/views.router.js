// routes/views.router.js
import { Router } from "express";
import ProductManager from "../managers/ProductManager.js";
import CartManager from "../managers/CartManager.js";

const router = Router();
const productManager = new ProductManager();
const cartManager = new CartManager();

// ─── GET / ────────────────────────────────────────────────────────────────────
// Redirigir home a /products
router.get("/", (req, res) => {
  res.redirect("/products");
});

// ─── GET /products ────────────────────────────────────────────────────────────
// Vista principal con lista de productos paginada
router.get("/products", async (req, res) => {
  try {
    const { limit = 10, page = 1, sort, query } = req.query;

    const result = await productManager.getProducts({ limit, page, sort, query });

    if (result.status === "error") {
      return res.render("error", { message: result.message });
    }

    // Construir array de páginas para la paginación en la vista
    const pages = [];
    for (let i = 1; i <= result.totalPages; i++) {
      pages.push({
        number: i,
        isCurrent: i === result.page,
      });
    }

    return res.render("index", {
      title: "Productos",
      products: result.payload,
      totalPages: result.totalPages,
      page: result.page,
      hasPrevPage: result.hasPrevPage,
      hasNextPage: result.hasNextPage,
      prevLink: result.prevLink,
      nextLink: result.nextLink,
      pages,
      // Pasar query params actuales para mantenerlos en links de paginación
      currentQuery: query || "",
      currentSort: sort || "",
      currentLimit: limit,
    });
  } catch (error) {
    return res.render("error", { message: error.message });
  }
});

// ─── GET /products/:pid ───────────────────────────────────────────────────────
// Vista detalle de un producto
router.get("/products/:pid", async (req, res) => {
  try {
    const { pid } = req.params;
    const product = await productManager.getProductById(pid);

    return res.render("productDetail", {
      title: product.title,
      product,
    });
  } catch (error) {
    return res.render("error", { message: error.message });
  }
});

// ─── GET /carts/:cid ──────────────────────────────────────────────────────────
// Vista del carrito con productos populados
router.get("/carts/:cid", async (req, res) => {
  try {
    const { cid } = req.params;
    const cart = await cartManager.getCartById(cid);

    // Calcular total del carrito
    const total = cart.products.reduce((acc, item) => {
      return acc + item.product.price * item.quantity;
    }, 0);

    return res.render("cart", {
      title: "Mi Carrito",
      cart,
      total: total.toFixed(2),
      isEmpty: cart.products.length === 0,
    });
  } catch (error) {
    return res.render("error", { message: error.message });
  }
});

// ─── GET /realtimeproducts ────────────────────────────────────────────────────
// Vista en tiempo real con WebSockets
router.get("/realtimeproducts", async (req, res) => {
  try {
    const result = await productManager.getProducts({ limit: 100 });
    return res.render("realTimeProducts", {
      title: "Productos en Tiempo Real",
      products: result.payload,
    });
  } catch (error) {
    return res.render("error", { message: error.message });
  }
});

export default router;
