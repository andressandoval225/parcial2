import { useEffect, useState } from "react";
import Login from "./components/login";
import Products from "./components/products";

function App() {
  const [isAuth, setIsAuth] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      setIsAuth(true);
    }
  }, []);

  if (!isAuth) {
    return <Login setIsAuth={setIsAuth} />;
  }

  return <Products setIsAuth={setIsAuth} />;
}

export default App;