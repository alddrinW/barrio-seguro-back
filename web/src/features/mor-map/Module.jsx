
import { Link } from 'react-router';
import { House, ArrowRight } from 'lucide-react';

import ModuleOverview from
  '../../shared/components/ModuleOverview.jsx';

import { modules } from '../../app/catalog.js';

import {
  getResidentPath,
} from '../../app/navigation/residentNavigation.js';

const module = modules.find(
  (item) => item.code === 'MOR-MAP'
);

export default function Module() {
  return (
    <>
      <ModuleOverview module={module} />

      <section
        className="card"
        style={{ marginTop: '24px' }}
      >
        <h2>Pantallas implementadas</h2>

        <p className="muted">
          MOR-MAP 01 · Inicio del morador
        </p>

        <Link
          to={getResidentPath('inicio')}
          className="button button--primary"
        >
          <House size={20} aria-hidden="true" />

          Abrir pantalla de Inicio

          <ArrowRight size={20} aria-hidden="true" />
        </Link>
        <p
          className="muted"
          style={{ marginTop: '24px' }}
        >
          MOR-MAP 02A · Mapa de lugares
        </p>

        <Link
          to={getResidentPath('mapa')}
          className="button button--primary"
        >
          Abrir mapa de lugares

          <ArrowRight
            size={20}
            aria-hidden="true"
          />
        </Link>
          <p
            className="muted"
            style={{ marginTop: '24px' }}
          >   
            MOR-MAP 02B · Mapa de incidentes
          </p>

          <Link
            to={`${getResidentPath('mapa')}?vista=incidentes`}
            className="button button--primary"
          >
            Abrir mapa de incidentes

            <ArrowRight
              size={20}
              aria-hidden="true"
            />
          </Link>

      </section>
    </>
  );
}
