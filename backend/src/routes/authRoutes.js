const express = require("express");
const jwt = require("jsonwebtoken");
const users = require("../data/users");

const router = express.Router();

router.post("/auth", (req, res) => {
  const { usuario, password } = req.body || {};

  if (!usuario || !password) {
    return res.status(400).json({
      error: {
        code: "BAD_REQUEST",
        message: "Debe enviar usuario y password"
      }
    });
  }

  const user = users.find(
    (u) => u.usuario === usuario && u.password === password
  );

  if (!user) {
    return res.status(401).json({
      error: {
        code: "INVALID_CREDENTIALS",
        message: "Usuario o contraseña incorrectos"
      }
    });
  }

  const token = jwt.sign(
    {
      sub: user.id,
      usuario: user.usuario,
      activo: user.activo
    },
    process.env.JWT_SECRET,
    { expiresIn: "1h" }
  );

  return res.status(200).json({
    data: {
      access_token: token,
      token_type: "Bearer",
      expires_in: 3600
    }
  });
});

module.exports = router;