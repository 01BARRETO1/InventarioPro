import { Request, Response } from "express";
import prisma from "../database/prisma";
import { buscarProducto } from "../services/buscarProducto";

// Buscar información de un producto por código de barras
export const buscarProductoPorCodigo = async (
  req: Request,
  res: Response
) => {

  try {

    const codigoBarras = String(req.params.codigo);

    if (!/^\d{8,14}$/.test(codigoBarras)) {
      res.status(400).json({
        mensaje: "Código de barras no válido"
      });
      return;
    }

    const producto = await buscarProducto(codigoBarras);

    res.json(producto);

  } catch (error) {

    console.log(error);

    res.status(500).json({
      mensaje: "Error al buscar el producto"
    });
  }
};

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
      marca,
      precio,
      categoria,
      fotoBase64,
      codigoBarras,
    } = req.body;

    const nuevoProducto = await prisma.producto.create({
      data: {
        nombre,
        marca: marca ?? "",
        precio,
        categoria,
        fotoBase64,
        codigoBarras: codigoBarras ?? ""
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
      marca,
      precio,
      categoria,
      fotoBase64,
      codigoBarras,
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
          marca,
          precio,
          categoria,
          fotoBase64,
          codigoBarras: codigoBarras ?? ""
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