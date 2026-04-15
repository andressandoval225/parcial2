import { useState } from "react";
import axios from "axios";
import "./crear.css";

function Crear({ onProductCreated }) {
  const [form, setForm] = useState({
    nombre: "",
    descripcion: "",
    subcategoria: "",
    precio: "",
    precioxcantidad: "",
    estado: "activo",
  });

  const [errores, setErrores] = useState({});
  const [mensaje, setMensaje] = useState("");

  const validate = () => {
    const newErrors = {};

    if (!form.nombre.trim()) newErrors.nombre = "El nombre es obligatorio";
    if (!form.descripcion.trim()) newErrors.descripcion = "La descripción es obligatoria";
    if (!form.subcategoria.trim()) newErrors.subcategoria = "La subcategoría es obligatoria";

    if (form.precio === "") {
      newErrors.precio = "El precio es obligatorio";
    } else if (Number(form.precio) <= 0) {
      newErrors.precio = "Debe ser un número positivo";
    }

    if (form.precioxcantidad === "") {
      newErrors.precioxcantidad = "El precio por cantidad es obligatorio";
    } else if (Number(form.precioxcantidad) <= 0) {
      newErrors.precioxcantidad = "Debe ser un número positivo";
    }

    setErrores(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });

    if (errores[e.target.name]) {
      setErrores({
        ...errores,
        [e.target.name]: "",
      });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMensaje("");

    if (!validate()) return;

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:3000/productos",
        {
          ...form,
          precio: Number(form.precio),
          precioxcantidad: Number(form.precioxcantidad),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (onProductCreated) {
        onProductCreated();
      }

    } catch (error) {
      if (error.response?.status === 400) {
        setMensaje(error.response?.data?.error?.message || "Datos inválidos");
      } else if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        window.location.reload();
      } else {
        setMensaje("Error al crear el producto");
      }
    }
  };

  return (
    <div className="crear-container">
      <form className="crear-card" onSubmit={handleSubmit}>
        <div className="crear-header">
          <p className="crear-subtitle">Gestión de productos</p>
          <h2>Nuevo producto</h2>
        </div>

        <div className="crear-form-grid">
          <div className="form-group">
            <label>Nombre</label>
            <input
              type="text"
              name="nombre"
              placeholder="Ingresa el nombre"
              value={form.nombre}
              onChange={handleChange}
            />
            {errores.nombre && <p className="error">{errores.nombre}</p>}
          </div>

          <div className="form-group">
            <label>Descripción</label>
            <input
              type="text"
              name="descripcion"
              placeholder="Ingresa la descripción"
              value={form.descripcion}
              onChange={handleChange}
            />
            {errores.descripcion && <p className="error">{errores.descripcion}</p>}
          </div>

          <div className="form-group">
            <label>Subcategoría</label>
            <input
              type="text"
              name="subcategoria"
              placeholder="Ingresa la subcategoría"
              value={form.subcategoria}
              onChange={handleChange}
            />
            {errores.subcategoria && <p className="error">{errores.subcategoria}</p>}
          </div>

          <div className="form-group">
            <label>Precio</label>
            <input
              type="number"
              name="precio"
              placeholder="Ingresa el precio"
              value={form.precio}
              onChange={handleChange}
            />
            {errores.precio && <p className="error">{errores.precio}</p>}
          </div>

          <div className="form-group">
            <label>Precio por cantidad</label>
            <input
              type="number"
              name="precioxcantidad"
              placeholder="Ingresa el precio por cantidad"
              value={form.precioxcantidad}
              onChange={handleChange}
            />
            {errores.precioxcantidad && (
              <p className="error">{errores.precioxcantidad}</p>
            )}
          </div>

          <div className="form-group">
            <label>Estado</label>
            <select name="estado" value={form.estado} onChange={handleChange}>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
        </div>

        {mensaje && <p className="mensaje">{mensaje}</p>}

        <div className="crear-actions">
          <button type="submit" className="save-btn">
            Crear producto
          </button>
        </div>
      </form>
    </div>
  );
}

export default Crear;