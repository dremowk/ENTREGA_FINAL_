// app.js - Punto de entrada de la aplicación
import express from "express";
import { engine } from "express-handlebars";
import { createServer } from "http";
import { Server } from "socket.io";
import { fileURLToPath } from "url";
import { dirname, join } from "path";
import mongoose from "mongoose";

// Importar routers
import productsRouter from "./routes/products.router.js";
import cartsRouter from "./routes/carts.router.js";
import viewsRouter from "./routes/views.router.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

const app = express();
const httpServer = createServer(app);
const io = new Server(httpServer);

const PORT = 8080;
const MONGO_URL = "mongodb://127.0.0.1:27017/ecommerce"; // Cambiar por tu URI de MongoDB Atlas si es necesario

// ─── Conexión a MongoDB ───────────────────────────────────────────────────────
mongoose
  .connect(MONGO_URL)
  .then(() => console.log("✅ Conectado a MongoDB"))
  .catch((err) => console.error("❌ Error al conectar a MongoDB:", err));

// ─── Configuración de Handlebars ──────────────────────────────────────────────
app.engine(
  "handlebars",
  engine({
    defaultLayout: "main",
    layoutsDir: join(__dirname, "views/layouts"),
    partialsDir: join(__dirname, "views/partials"),
    // Helpers personalizados para las vistas
    helpers: {
      eq: (a, b) => a === b,
      gt: (a, b) => a > b,
      lt: (a, b) => a < b,
      gte: (a, b) => a >= b,
      lte: (a, b) => a <= b,
      multiply: (a, b) => (a * b).toFixed(2),
      add: (a, b) => a + b,
      subtract: (a, b) => a - b,
      range: (start, end) => {
        const arr = [];
        for (let i = start; i <= end; i++) arr.push(i);
        return arr;
      },
    },
  }),
);
app.set("view engine", "handlebars");
app.set("views", join(__dirname, "views"));

// ─── Middlewares ──────────────────────────────────────────────────────────────
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(join(__dirname, "../public")));

// Pasar instancia de socket.io a los routers via middleware
app.use((req, res, next) => {
  req.io = io;
  next();
});

// ─── Rutas ────────────────────────────────────────────────────────────────────
app.use("/api/products", productsRouter);
app.use("/api/carts", cartsRouter);
app.use("/", viewsRouter);

// ─── Socket.io ────────────────────────────────────────────────────────────────
io.on("connection", (socket) => {
  console.log("🔌 Nuevo cliente conectado:", socket.id);

  socket.on("disconnect", () => {
    console.log("🔌 Cliente desconectado:", socket.id);
  });
});

// ─── Iniciar servidor ─────────────────────────────────────────────────────────
httpServer.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
