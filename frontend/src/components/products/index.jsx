import { useEffect, useState } from "react";
import axios from "axios";
import "./products.css";
import Crear from "../crear";
import Editar from "../editar";
import Buscador from "../buscador";

function Products({ setIsAuth }) {
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [mensaje, setMensaje] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [showEditForm, setShowEditForm] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setMensaje("");

      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:3000/productos", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProducts(res.data.data);
      setFilteredProducts(res.data.data);
    } catch (error) {
      if (error.response?.status === 401) {
        localStorage.removeItem("token");
        setIsAuth(false);
        setMensaje("Token inválido o expirado");
      } else if (error.response?.status === 403) {
        localStorage.removeItem("token");
        setIsAuth(false);
        setMensaje("Usuario inactivo, acceso denegado");
      } else {
        setMensaje("Error al cargar productos");
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsAuth(false);
  };

  const handleEdit = (product) => {
    setSelectedProduct(product);
    setShowEditForm(true);
  };

  const handleDelete = async (id) => {
    const confirmar = window.confirm("¿Seguro que deseas eliminar este producto?");
    if (!confirmar) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:3000/productos/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setMensaje("Producto eliminado correctamente");
      fetchProducts();
    } catch (error) {
      if (error.response?.status === 401 || error.response?.status === 403) {
        localStorage.removeItem("token");
        setIsAuth(false);
      } else {
        setMensaje(error.response?.data?.error?.message || "Error al eliminar");
      }
    }
  };

  return (
    <div className="products-page">
      <div className="products-container">
        <div className="products-topbar">
          <div>
            <p className="products-subtitle">Panel de administración</p>
            <h1>Lista de Productos</h1>
          </div>

          <div className="actions">
            <button className="btn btn-primary" onClick={() => setShowForm(true)}>
              + Nuevo producto
            </button>
            <button className="btn btn-danger" onClick={handleLogout}>
              Cerrar sesión
            </button>
          </div>
        </div>

        {mensaje && <p className="products-message">{mensaje}</p>}

        {showForm && (
          <div className="modal-overlay" onClick={() => setShowForm(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setShowForm(false)}>
                ✕
              </button>

              <Crear
                onProductCreated={() => {
                  fetchProducts();
                  setShowForm(false);
                }}
              />
            </div>
          </div>
        )}

        {showEditForm && selectedProduct && (
          <div className="modal-overlay" onClick={() => setShowEditForm(false)}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
              <button className="close-btn" onClick={() => setShowEditForm(false)}>
                ✕
              </button>

              <Editar
                product={selectedProduct}
                onClose={() => setShowEditForm(false)}
                onProductUpdated={() => {
                  fetchProducts();
                  setShowEditForm(false);
                  setSelectedProduct(null);
                  setMensaje("Producto actualizado correctamente");
                }}
              />
            </div>
          </div>
        )}

        {!loading && (
          <Buscador products={products} onFilter={setFilteredProducts} />
        )}

        <div className="products-card">
          {loading ? (
            <div className="loading-box">
              <p>Cargando productos...</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table className="products-table">
                <thead>
                  <tr>
                    <th>Nombre</th>
                    <th>Descripción</th>
                    <th>Subcategoría</th>
                    <th>Precio</th>
                    <th>Precio x cantidad</th>
                    <th>Estado</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredProducts.length > 0 ? (
                    filteredProducts.map((product) => (
                      <tr key={product.id}>
                        <td>{product.nombre}</td>
                        <td>{product.descripcion}</td>
                        <td>{product.subcategoria}</td>
                        <td>${product.precio}</td>
                        <td>${product.precioxcantidad}</td>
                        <td>
                          <span
                            className={`status-badge ${
                              String(product.estado).toLowerCase() === "activo"
                                ? "status-active"
                                : "status-inactive"
                            }`}
                          >
                            {product.estado}
                          </span>
                        </td>
                        <td>
                          <div className="table-actions">
                            <button
                              className="table-btn edit-btn"
                              onClick={() => handleEdit(product)}
                            >
                              Editar
                            </button>
                            <button
                              className="table-btn delete-btn"
                              onClick={() => handleDelete(product.id)}
                            >
                              Eliminar
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="7" className="empty-row">
                        No se encontraron productos
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Products;