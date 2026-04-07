// managers/ProductManager.js
import Product from "../models/product.model.js";

class ProductManager {
  // ─── Obtener productos con filtros, paginación y ordenamiento ─────────────
  async getProducts({ limit = 10, page = 1, sort, query } = {}) {
    try {
      // Construir filtro de búsqueda
      const filter = {};

      if (query) {
        // Buscar por categoría o por disponibilidad (status)
        if (query === "true" || query === "false") {
          filter.status = query === "true";
        } else {
          // Búsqueda por categoría (case-insensitive)
          filter.category = { $regex: query, $options: "i" };
        }
      }

      // Opciones de paginación
      const options = {
        page: parseInt(page),
        limit: parseInt(limit),
        lean: true, // Retorna objetos JS planos (mejor rendimiento)
      };

      // Ordenamiento por precio
      if (sort === "asc") {
        options.sort = { price: 1 };
      } else if (sort === "desc") {
        options.sort = { price: -1 };
      }

      const result = await Product.paginate(filter, options);

      // Construir links de paginación
      const baseUrl = "/api/products";
      const queryParams = [];
      if (query) queryParams.push(`query=${query}`);
      if (sort) queryParams.push(`sort=${sort}`);
      if (limit !== 10) queryParams.push(`limit=${limit}`);
      const baseQuery = queryParams.length ? `&${queryParams.join("&")}` : "";

      return {
        status: "success",
        payload: result.docs,
        totalPages: result.totalPages,
        prevPage: result.prevPage,
        nextPage: result.nextPage,
        page: result.page,
        hasPrevPage: result.hasPrevPage,
        hasNextPage: result.hasNextPage,
        prevLink: result.hasPrevPage
          ? `${baseUrl}?page=${result.prevPage}${baseQuery}`
          : null,
        nextLink: result.hasNextPage
          ? `${baseUrl}?page=${result.nextPage}${baseQuery}`
          : null,
      };
    } catch (error) {
      return { status: "error", message: error.message };
    }
  }

  // ─── Obtener producto por ID ───────────────────────────────────────────────
  async getProductById(id) {
    try {
      const product = await Product.findById(id).lean();
      if (!product) throw new Error(`Producto con id ${id} no encontrado`);
      return product;
    } catch (error) {
      throw new Error(error.message);
    }
  }

  // ─── Agregar producto ──────────────────────────────────────────────────────
  async addProduct({ title, description, code, price, status = true, stock, category, thumbnails = [] }) {
    // Validar campos obligatorios
    if (!title || !description || !code || price == null || stock == null || !category) {
      throw new Error("Todos los campos obligatorios deben completarse: title, description, code, price, stock, category");
    }

    // Verificar código único
    const exists = await Product.findOne({ code });
    if (exists) throw new Error(`Ya existe un producto con el código "${code}"`);

    const newProduct = await Product.create({
      title,
      description,
      code,
      price,
      status,
      stock,
      category,
      thumbnails,
    });

    return newProduct;
  }

  // ─── Actualizar producto ───────────────────────────────────────────────────
  async updateProduct(id, updateData) {
    // No permitir cambiar el _id
    delete updateData._id;

    const updated = await Product.findByIdAndUpdate(id, updateData, {
      new: true,       // Retorna el documento actualizado
      runValidators: true, // Ejecuta las validaciones del schema
    });

    if (!updated) throw new Error(`Producto con id ${id} no encontrado`);
    return updated;
  }

  // ─── Eliminar producto ─────────────────────────────────────────────────────
  async deleteProduct(id) {
    const deleted = await Product.findByIdAndDelete(id);
    if (!deleted) throw new Error(`Producto con id ${id} no encontrado`);
    return deleted;
  }
}

export default ProductManager;
