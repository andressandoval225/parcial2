import { useState } from "react";
import axios from "axios";
import "./login.css";
import loginImg from "../../assets/loginimagen.png";

function Login({ setIsAuth }) {
  const [usuario, setUsuario] = useState("");
  const [password, setPassword] = useState("");
  const [mensaje, setMensaje] = useState("");

  const handleLogin = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!usuario || !password) {
      setMensaje("Todos los campos son obligatorios");
      return;
    }

    try {
      const res = await axios.post("http://localhost:3000/auth", {
        usuario,
        password,
      });

      const token = res.data.data.access_token;
      localStorage.setItem("token", token);
      setIsAuth(true);

    } catch (error) {
      setMensaje(
        error.response?.data?.error?.message || "Error al iniciar sesión"
      );
    }
  };

  return (
    <div className="login-container">
      <form className="login-card" onSubmit={handleLogin}>
        
        <div className="login-image">
          <img src={loginImg} alt="login visual" />
        </div>

        <div className="login-body">
          <h2>Login</h2>

          <input
            type="text"
            placeholder="Username"
            value={usuario}
            onChange={(e) => setUsuario(e.target.value)}
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />

          <button type="submit">Login</button>

     

          {mensaje && <p className="error">{mensaje}</p>}
        </div>

      </form>
    </div>
  );
}

export default Login;