
export const fetchClientes = async () => {
    try {
      const res = await fetch("http://localhost:5000/clientes");
      const data = await res.json();
      return data;


    } catch (error) {
      console.error("Error al obtener clientes:", error);
    }
  };

  // ... existing code ...

export const fetchClientePorId = async (id) => {
  try {
    const res = await fetch(`http://localhost:5000/clientes/${id}`);
    const data = await res.json();
    return data;
  } catch (error) {
    console.error("Error al obtener cliente:", error);
    return null;
  }
};
