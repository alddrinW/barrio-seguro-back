import { Link, useSearchParams } from 'react-router';
import { ArrowLeft, ArrowRight, CirclePlus } from 'lucide-react';
import ModuleOverview from '../../shared/components/ModuleOverview.jsx';
import { modules } from '../../app/catalog.js';
import NewReportPage from './pages/NewReportPage.jsx';

const module = modules.find((item) => item.code === 'MOR-REP');

export default function Module() {
  const [searchParams] = useSearchParams();
  const activeView = searchParams.get('vista');

  if (activeView === 'nuevo-aviso') {
    return (
      <>
        <div className="mor-rep-dev-bar">
          <Link to="/dev/mor-rep" className="button button--secondary">
            <ArrowLeft size={18} aria-hidden="true" />
            Volver al inventario de MOR-REP
          </Link>
          <span className="muted">Vista previa local · 10 · Nuevo aviso</span>
        </div>

        <NewReportPage />
      </>
    );
  }

  return (
    <>
      <ModuleOverview module={module} />

      <section className="card" style={{ marginTop: '24px' }}>
        <h2>Pantallas implementadas</h2>
        <p className="muted">
          MOR-REP 10 · Nuevo aviso (incluye 11A · Visibilidad, 11B · Archivos, 12 · Revisar aviso
          y 13 · Aviso recibido)
        </p>

        <Link to="/dev/mor-rep?vista=nuevo-aviso" className="button button--primary">
          <CirclePlus size={20} aria-hidden="true" />
          Abrir pantalla Nuevo aviso
          <ArrowRight size={20} aria-hidden="true" />
        </Link>
      </section>
    </>
  );
}

