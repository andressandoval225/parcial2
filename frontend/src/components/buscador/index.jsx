import { useEffect, useState } from "react";
import "./buscador.css";

function Buscador({ products, onFilter }) {
  const [search, setSearch] = useState("");

  useEffect(() => {
    const texto = search.toLowerCase().trim();

    if (!texto) {
      onFilter(products);
      return;
    }

    const filtrados = products.filter((product) => {
      return (
        product.nombre?.toLowerCase().includes(texto) ||
        product.descripcion?.toLowerCase().includes(texto) ||
        product.subcategoria?.toLowerCase().includes(texto)
      );
    });

    onFilter(filtrados);
  }, [search, products, onFilter]);

  return (
    <div className="buscador-container">
      <input
        type="text"
        placeholder="Buscar por nombre, descripción o subcategoría..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="buscador-input"
      />
    </div>
  );
}

export default Buscador;