const express = require("express");
const authMiddleware = require("../middlewares/authMiddleware");
const store = require("../data/products");

const router = express.Router();

router.use(authMiddleware);

const validateProduct = (body) => {
  const errors = [];

  const {
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado
  } = body || {};

  if (!nombre) {
    errors.push({
      field: "nombre",
      message: "Este campo es obligatorio"
    });
  }

  if (!descripcion) {
    errors.push({
      field: "descripcion",
      message: "Este campo es obligatorio"
    });
  }

  if (!subcategoria) {
    errors.push({
      field: "subcategoria",
      message: "Este campo es obligatorio"
    });
  }

  if (precio === undefined) {
    errors.push({
      field: "precio",
      message: "Este campo es obligatorio"
    });
  } else if (typeof precio !== "number" || precio <= 0) {
    errors.push({
      field: "precio",
      message: "Debe ser un número positivo"
    });
  }

  if (precioxcantidad === undefined) {
    errors.push({
      field: "precioxcantidad",
      message: "Este campo es obligatorio"
    });
  } else if (typeof precioxcantidad !== "number" || precioxcantidad <= 0) {
    errors.push({
      field: "precioxcantidad",
      message: "Debe ser un número positivo"
    });
  }

  if (!estado) {
    errors.push({
      field: "estado",
      message: "Este campo es obligatorio"
    });
  } else if (!["activo", "inactivo"].includes(estado)) {
    errors.push({
      field: "estado",
      message: "Solo se permite 'activo' o 'inactivo'"
    });
  }

  return errors;
};

// GET /productos con filtros y paginacion
router.get("/productos", (req, res) => {
  let result = [...store.products];

  const { subcategoria, estado, nombre, page = 1, limit = 10 } = req.query;

  if (subcategoria) {
    result = result.filter(
      (p) => p.subcategoria.toLowerCase() === subcategoria.toLowerCase()
    );
  }

  if (estado) {
    result = result.filter(
      (p) => p.estado.toLowerCase() === estado.toLowerCase()
    );
  }

  if (nombre) {
    result = result.filter((p) =>
      p.nombre.toLowerCase().includes(nombre.toLowerCase())
    );
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);

  const total = result.length;
  const totalPages = Math.ceil(total / limitNum) || 1;
  const startIndex = (pageNum - 1) * limitNum;
  const endIndex = startIndex + limitNum;

  const paginatedProducts = result.slice(startIndex, endIndex);

  return res.status(200).json({
    data: paginatedProducts,
    pagination: {
      page: pageNum,
      limit: limitNum,
      total,
      totalPages
    }
  });
});

// GET /productos/:id
router.get("/productos/:id", (req, res) => {
  const id = Number(req.params.id);

  const product = store.products.find((p) => p.id === id);

  if (!product) {
    return res.status(404).json({
      error: {
        code: "PRODUCT_NOT_FOUND",
        message: `No se encontró el producto con id ${id}`
      }
    });
  }

  return res.status(200).json({
    data: product
  });
});

// POST /productos
router.post("/productos", (req, res) => {
  const errors = validateProduct(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Datos de entrada inválidos",
        details: errors
      }
    });
  }

  const {
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado
  } = req.body;

  const newProduct = {
    id: store.currentId++,
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado
  };

  store.products.push(newProduct);

  return res.status(201).json({
    data: newProduct
  });
});

// PUT /productos/:id
router.put("/productos/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = store.products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: {
        code: "PRODUCT_NOT_FOUND",
        message: `No se encontró el producto con id ${id}`
      }
    });
  }

  const errors = validateProduct(req.body);

  if (errors.length > 0) {
    return res.status(400).json({
      error: {
        code: "VALIDATION_ERROR",
        message: "Datos de entrada inválidos",
        details: errors
      }
    });
  }

  const {
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado
  } = req.body;

  const updatedProduct = {
    id,
    nombre,
    descripcion,
    subcategoria,
    precio,
    precioxcantidad,
    estado
  };

  store.products[index] = updatedProduct;

  return res.status(200).json({
    data: updatedProduct
  });
});

// DELETE /productos/:id
router.delete("/productos/:id", (req, res) => {
  const id = Number(req.params.id);

  const index = store.products.findIndex((p) => p.id === id);

  if (index === -1) {
    return res.status(404).json({
      error: {
        code: "PRODUCT_NOT_FOUND",
        message: `No se encontró el producto con id ${id}`
      }
    });
  }

  store.products.splice(index, 1);

  return res.status(200).json({
    data: {
      message: "Producto eliminado exitosamente"
    }
  });
});

module.exports = router;