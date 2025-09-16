import { useEffect, useState } from "react";

export function useProfesionalesPorServicio(servicioSeleccionado) {
  const [profesionales, setProfesionales] = useState([]);
  const [profesionalSeleccionado, setProfesionalSeleccionado] = useState('');

  useEffect(() => {
    if (!servicioSeleccionado) {
      setProfesionales([]);
      setProfesionalSeleccionado('');
      return;
    }

    fetch(`http://localhost:5000/servicios/${servicioSeleccionado}/profesionales`)
      .then(res => res.json())
      .then(data => {
        setProfesionales(data);
        setProfesionalSeleccionado('');
      });
  }, [servicioSeleccionado]);

  return {
    profesionales,
    profesionalSeleccionado,
    setProfesionalSeleccionado
  };
}