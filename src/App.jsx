import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { CarteraProvider } from './store/CarteraContext';
import Sidebar from './components/Sidebar';

import Dashboard from './pages/Dashboard';
import RegistroParticular from './pages/RegistroParticular';
import SubirArchivo from './pages/SubirArchivo';
import MapeoColumnas from './pages/MapeoColumnas';
import ResumenProcesamiento from './pages/ResumenProcesamiento';
// IMPORTACIONES FINALES:
import ColaHuerfanos from './pages/ColaHuerfanos';
import ListaGlosas from './pages/ListaGlosas';
import DetalleGlosa from './pages/DetalleGlosa';
import Configuracion from './pages/Configuracion';

function App() {
  return (
    <CarteraProvider>
      <BrowserRouter>
        <div className="flex min-h-screen bg-slate-50 font-sans text-slate-800">
          <Sidebar />
          <div className="flex-1 flex flex-col ml-64">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/particular" element={<RegistroParticular />} />
              <Route path="/subir" element={<SubirArchivo />} />
              <Route path="/mapeo" element={<MapeoColumnas />} />
              <Route path="/resumen" element={<ResumenProcesamiento />} />
              <Route path="/huerfanos" element={<ColaHuerfanos />} />
              <Route path="/glosas" element={<ListaGlosas />} />
              <Route path="/glosas/:id" element={<DetalleGlosa />} />
              <Route path="/configuracion" element={<Configuracion />} />
            </Routes>
          </div>
        </div>
      </BrowserRouter>
    </CarteraProvider>
  );
}

export default App;