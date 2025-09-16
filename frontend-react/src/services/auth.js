// services/auth.js
export const verificarToken = async () => {
  try {
    const res = await fetch("http://localhost:5000/inicio", {
      method: "GET",
      credentials: "include", // 🔥 manda la cookie al backend
    });

    if (!res.ok) {
      return false; // Token inválido o no existe
    }

    const data = await res.json();
    console.log("Token válido ✅", data);
    return true;
  } catch (err) {
    console.error("Error al verificar token:", err);
    return false;
  }
};
