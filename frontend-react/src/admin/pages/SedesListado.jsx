import AppNavbar from "../components/AppNavbar";
import Tabla from "../components/Tabla";
import * as conf_tabla_servicios from "../config/config_tabla_sedes";

const url = "http://localhost:5000/sedes";

function Citas() {
  return (
    <div className="min-h-screen flex bg-[#F2F4F7] flex-col dark:bg-black">
      {/* Navbar arriba */}
      <AppNavbar />

      {/* Contenido cor margen */}
      <div className="flex-1 px-8  py-6">
        <div className="flex bg-white m-5 rounded-lg shadow-md overflow-hidden">
          {/* Contenido principal */}
          <div className="fbg-white w-full  rounded shadow-md p-10 dark:bg-[#1c1d1e] ">
            <div className="overflow-x-auto dark:text-white  text-black ">
              <Tabla conf_tabla={conf_tabla_servicios} url_api={url} />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
export default Citas;
