# E-Commerce Backend — Entrega Final

Backend de e-commerce desarrollado con **Node.js**, **Express**, **MongoDB** (Mongoose) y **Handlebars**. Incluye gestión completa de productos y carritos con paginación, filtros, ordenamiento y vistas renderizadas en servidor.

---

## 🚀 Tecnologías

- **Node.js** (ES Modules)
- **Express.js**
- **MongoDB + Mongoose**
- **mongoose-paginate-v2** — paginación profesional
- **Express Handlebars** — motor de plantillas
- **Socket.io** — actualización en tiempo real

---

## 📁 Estructura del proyecto

```
src/
├── app.js                    # Punto de entrada
├── models/
│   ├── product.model.js      # Schema de Product con paginación
│   └── cart.model.js         # Schema de Cart con ref a Product
├── managers/
│   ├── ProductManager.js     # Lógica de negocio de productos
│   └── CartManager.js        # Lógica de negocio de carritos
├── routes/
│   ├── products.router.js    # Endpoints /api/products
│   ├── carts.router.js       # Endpoints /api/carts
│   └── views.router.js       # Rutas de vistas Handlebars
└── views/
    ├── layouts/main.handlebars
    ├── index.handlebars        # Lista de productos con paginación
    ├── productDetail.handlebars# Detalle de producto + agregar al carrito
    ├── cart.handlebars         # Vista del carrito
    ├── realTimeProducts.handlebars
    └── error.handlebars
public/
├── css/styles.css
└── js/main.js
```

---

## ⚙️ Instalación

```bash
# 1. Clonar el repositorio
git clone <url-del-repo>
cd ecommerce-backend

# 2. Instalar dependencias
npm install

# 3. Configurar MongoDB
# Editar la variable MONGO_URL en src/app.js
# Por defecto: mongodb://127.0.0.1:27017/ecommerce

# 4. Iniciar el servidor
npm run dev      # Con nodemon (desarrollo)
npm start        # Sin nodemon (producción)
```

El servidor quedará disponible en: `http://localhost:8080`

---

## 🛒 Endpoints — Productos

| Método | Ruta | Descripción |
|--------|------|-------------|
| GET | `/api/products` | Listar productos (con filtros, paginación, ordenamiento) |
| GET | `/api/products/:pid` | Obtener producto por ID |
| POST | `/api/products` | Crear producto |
| PUT | `/api/products/:pid` | Actualizar producto |
| DELETE | `/api/products/:pid` | Eliminar producto |

### Query params de GET `/api/products`

| Param | Tipo | Default | Descripción |
|-------|------|---------|-------------|
| `limit` | number | 10 | Cantidad de resultados por página |
| `page` | number | 1 | Página a consultar |
| `sort` | `asc` / `desc` | — | Ordenar por precio |
| `query` | string | — | Filtrar por categoría o por disponibilidad (`true`/`false`) |

**Ejemplo:**
```
GET /api/products?limit=5&page=2&sort=asc&query=electrónica
```

**Respuesta:**
```json
{
  "status": "success",
  "payload": [...],
  "totalPages": 4,
  "prevPage": 1,
  "nextPage": 3,
  "page": 2,
  "hasPrevPage": true,
  "hasNextPage": true,
  "prevLink": "/api/products?page=1&query=electrónica&sort=asc",
  "nextLink": "/api/products?page=3&query=electrónica&sort=asc"
}
```

---

## 🛒 Endpoints — Carritos

| Método | Ruta | Descripción |
|--------|------|-------------|
| POST | `/api/carts` | Crear carrito vacío |
| GET | `/api/carts/:cid` | Ver carrito (con productos **populados**) |
| POST | `/api/carts/:cid/products/:pid` | Agregar producto (o incrementar cantidad) |
| DELETE | `/api/carts/:cid/products/:pid` | Eliminar producto del carrito |
| PUT | `/api/carts/:cid` | Reemplazar todos los productos del carrito |
| PUT | `/api/carts/:cid/products/:pid` | Actualizar solo la cantidad de un producto |
| DELETE | `/api/carts/:cid` | Vaciar carrito (eliminar todos los productos) |

---

## 🖥️ Vistas

| Ruta | Vista |
|------|-------|
| `/products` | Catálogo con filtros y paginación |
| `/products/:pid` | Detalle del producto + botón agregar al carrito |
| `/carts/:cid` | Vista del carrito con productos completos |
| `/realtimeproducts` | Gestión en tiempo real con WebSockets |

---

## 📝 Notas importantes

- El modelo de `Cart` almacena **solo el ObjectId** del producto en `products[].product`, pero al consultarse usa `.populate()` para devolver el objeto completo.
- El campo `query` en `/api/products` permite filtrar por **categoría** (texto) o por **disponibilidad** pasando `true` o `false`.
- Todos los endpoints siguen el formato de respuesta `{ status, payload }`.
