import express from "express";
import cors from "cors";

import routes from "./routes/routes";

const app = express();

// Permite recibir JSON
app.use(express.json({ limit: "10mb" }));

// Permite conexiones desde otros programas (React Native, Postman, etc.)
app.use(cors());

// Rutas de productos
app.use("/productos", routes);

// Ruta de prueba
app.get("/", (req, res) => {
  res.json({
    mensaje: "API Inventario funcionando correctamente"
  });
});

// Levantar servidor
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor ejecutándose en puerto ${PORT}`);
});