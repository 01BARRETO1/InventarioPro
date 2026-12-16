import { Request, Response } from "express";
import prisma from "../database/prisma";

// Obtener todos los productos
export const getProductos = async (
  req: Request,
  res: Response
) => {
  try {
    const productos = await prisma.producto.findMany({
      orderBy: {
        id: "asc",
      },
    });

    res.json(productos);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al obtener productos",
    });
  }
};

// Obtener producto por id
export const getProductoById = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const producto = await prisma.producto.findUnique({
      where: {
        id,
      },
    });

    if (!producto) {
      return res.status(404).json({
        message: "Producto no encontrado",
      });
    }

    res.json(producto);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al buscar producto",
    });
  }
};

// Crear producto
export const createProducto = async (
  req: Request,
  res: Response
) => {
  try {
    const {
      nombre,
      precio,
      categoria,
      fotoBase64,
    } = req.body;

    const nuevoProducto = await prisma.producto.create({
      data: {
        nombre,
        precio,
        categoria,
        fotoBase64,
      },
    });

    res.status(201).json(nuevoProducto);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al crear producto",
    });
  }
};

// Actualizar producto
export const updateProducto = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const {
      nombre,
      precio,
      categoria,
      fotoBase64,
    } = req.body;

    const existe = await prisma.producto.findUnique({
      where: {
        id,
      },
    });

    if (!existe) {
      return res.status(404).json({
        message: "Producto no encontrado",
      });
    }

    const productoActualizado =
      await prisma.producto.update({
        where: {
          id,
        },
        data: {
          nombre,
          precio,
          categoria,
          fotoBase64,
        },
      });

    res.json(productoActualizado);
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al actualizar producto",
    });
  }
};

// Eliminar producto
export const deleteProducto = async (
  req: Request,
  res: Response
) => {
  try {
    const id = Number(req.params.id);

    const existe = await prisma.producto.findUnique({
      where: {
        id,
      },
    });

    if (!existe) {
      return res.status(404).json({
        message: "Producto no encontrado",
      });
    }

    await prisma.producto.delete({
      where: {
        id,
      },
    });

    res.json({
      message: "Producto eliminado correctamente",
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({
      message: "Error al eliminar producto",
    });
  }
};