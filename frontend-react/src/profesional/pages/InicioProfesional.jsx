import * as config_tabla_citas from '../../admin/config/config_tabla_citas_p';
import { useEffect,useState } from 'react';
import ModalEstadoCita from '../components/ModalEstadoCita';
import { useNavigate } from 'react-router-dom';
import Tabla from '../../admin/components/TablaProfesional';
import useAutorizarProfesional from '../hooks/useAutorizarProfesional';

export default function InicioProfesional() {
 const navigate = useNavigate();
const url_citas = "http://localhost:5000/citas/profesional?cedula=1193118830";
  
const { user, isLoading, isAuthorized } = useAutorizarProfesional();
  const [datosAEditar, setDatosAEditar] = useState(null);
   const [showModalEditar, setShowModalEditar] = useState(false);

  useEffect(() => {
    if (!isLoading && !isAuthorized) {
      navigate("/profesional/login");
    }
  }, [isLoading, isAuthorized, navigate]);

  if (isLoading) {
    return <p className="text-center mt-10 text-gray-500">Cargando perfil...</p>;
  }

  if (!user.nombre) {
    return null; // o un mensaje de error
  }

 const editarEstado = async (nuevoEstado) => {
  try {
    const res = await fetch(`http://localhost:5000/citas/${datosAEditar.id}/estado`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ estado: nuevoEstado })
    });

    if (!res.ok) throw new Error('Error al actualizar el estado');
    const data = await res.json();
    console.log("Estado actualizado:", data);

    // Recargar tabla después de actualizar
    setShowModalEditar(false);
  } catch (error) {
    console.error(error);
    alert("Hubo un error al actualizar el estado");
  }
};



  const handleLogout = () => {
    localStorage.removeItem('profesional');
    window.location.href = '/profesional/login';
  };

  return (
    <div className="min-h-screen bg-gray-100 dark:bg-black ">
      {/* Navbar */}
      <nav className="bg-blue-500  shadow p-4 flex justify-between items-center dark:bg-blue-500  ">
        <h1 className="text-xl font-bold text-white dark:text-white">Portal Profesional</h1>
        <div className="flex items-center gap-4">
          <span className="text-gray-600 font-medium">
          
          </span>
          <button
            onClick={handleLogout}
            className="bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 transition"
          >
            Cerrar sesión
          </button>
        </div>
      </nav>

      {/* Contenido principal */}
      <div className="p-6">
        <h2 className="text-2xl font-semibold mb-6 text-gray-800 dark:text-white">Citas</h2>
          <div className="overflow-x-auto dark:bg-gray-800 p-5 rounded dark:text-white bg-white">
         
                <Tabla
                 conf_tabla={config_tabla_citas}
                 url_api={url_citas}
                 onEdit={(fila) => {
                 console.log('Datos de fila al editar:', fila);
                  setDatosAEditar(fila);
                  setShowModalEditar(true);
                 }}
                 
               />           

             <ModalEstadoCita
              isOpen={showModalEditar}
              onClose={() => setShowModalEditar(false)}
              onSubmit={editarEstado}
              datosIniciales={datosAEditar}
            />

          
          </div>
      </div>
    </div>
  );
}
