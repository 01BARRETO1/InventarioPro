import { Router } from "express";
import { buscarProductoPorCodigo } from "../controllers/controller";

import {
  getProductos,
  getProductoById,
  createProducto,
  updateProducto,
  deleteProducto
} from "../controllers/controller";

const router = Router();

router.get("/lookup/:codigo", buscarProductoPorCodigo);

// Obtener todos los productos
router.get("/", getProductos);

// Obtener un producto por id
router.get("/:id", getProductoById);

// Crear producto
router.post("/", createProducto);

// Actualizar producto
router.put("/:id", updateProducto);

// Eliminar producto
router.delete("/:id", deleteProducto);

export default router;