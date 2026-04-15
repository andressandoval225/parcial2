const jwt = require("jsonwebtoken");

const authMiddleware = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({
      error: {
        code: "NO_TOKEN",
        message: "Token de autenticación requerido"
      }
    });
  }

  if (!authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Formato de token inválido"
      }
    });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    if (!decoded.activo) {
      return res.status(403).json({
        error: {
          code: "USER_INACTIVE",
          message: "Usuario inactivo, acceso denegado"
        }
      });
    }

    req.user = decoded;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        error: {
          code: "TOKEN_EXPIRED",
          message: "El token ha expirado"
        }
      });
    }

    return res.status(401).json({
      error: {
        code: "INVALID_TOKEN",
        message: "Token inválido"
      }
    });
  }
};

module.exports = authMiddleware;