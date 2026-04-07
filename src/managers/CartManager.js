// managers/CartManager.js
import Cart from "../models/cart.model.js";

class CartManager {
  // ─── Crear carrito ─────────────────────────────────────────────────────────
  async createCart() {
    const newCart = await Cart.create({ products: [] });
    return newCart;
  }

  // ─── Obtener carrito por ID con populate ──────────────────────────────────
  async getCartById(cid) {
    // populate() trae los datos completos del producto referenciado
    const cart = await Cart.findById(cid).populate("products.product").lean();
    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);
    return cart;
  }

  // ─── Agregar producto al carrito ───────────────────────────────────────────
  async addProductToCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);

    // Verificar si el producto ya existe en el carrito
    const existingItem = cart.products.find(
      (item) => item.product.toString() === pid
    );

    if (existingItem) {
      // Si ya existe, incrementar cantidad
      existingItem.quantity += 1;
    } else {
      // Si no existe, agregarlo con quantity 1
      cart.products.push({ product: pid, quantity: 1 });
    }

    await cart.save();
    return cart;
  }

  // ─── Eliminar producto del carrito ────────────────────────────────────────
  async removeProductFromCart(cid, pid) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);

    // Filtrar el producto a eliminar
    const initialLength = cart.products.length;
    cart.products = cart.products.filter(
      (item) => item.product.toString() !== pid
    );

    if (cart.products.length === initialLength) {
      throw new Error(`Producto con id ${pid} no encontrado en el carrito`);
    }

    await cart.save();
    return cart;
  }

  // ─── Actualizar carrito completo (array de productos) ─────────────────────
  async updateCart(cid, products) {
    // products debe ser un array con formato: [{ product: id, quantity: n }, ...]
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products },
      { new: true, runValidators: true }
    ).populate("products.product");

    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);
    return cart;
  }

  // ─── Actualizar solo la cantidad de un producto en el carrito ─────────────
  async updateProductQuantity(cid, pid, quantity) {
    const cart = await Cart.findById(cid);
    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);

    const item = cart.products.find(
      (item) => item.product.toString() === pid
    );

    if (!item) {
      throw new Error(`Producto con id ${pid} no encontrado en el carrito`);
    }

    item.quantity = quantity;
    await cart.save();
    return cart;
  }

  // ─── Vaciar carrito (eliminar todos los productos) ─────────────────────────
  async clearCart(cid) {
    const cart = await Cart.findByIdAndUpdate(
      cid,
      { products: [] },
      { new: true }
    );
    if (!cart) throw new Error(`Carrito con id ${cid} no encontrado`);
    return cart;
  }
}

export default CartManager;
