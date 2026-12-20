import { Button } from '../../../shared/components/Button.jsx';
import { Empty } from '../../../shared/components/Feedback.jsx';
import WatchRequestCard from '../components/WatchRequestCard.jsx';

export default function HomeCarePage({
  requests,
  onRegister,
  onOpen,
  onHelp,
}) {
  return (
    <div className="mor-cuid">
      <header className="mor-cuid-heading">
        <h1>Cuidar mi hogar</h1>
        <p>
          Si vas a salir de casa por varios días, puedes solicitar vigilancia a la directiva.
        </p>
      </header>

      <div className="mor-cuid-actions">
        <Button onClick={onRegister}>Registrar una ausencia</Button>
      </div>

      <section className="card mor-cuid-card" style={{ marginTop: '16px' }}>
        <h2>Mis registros</h2>

        {requests.length === 0 ? (
          <Empty title="Aún no hay registros">
            <p>Cuando registres una ausencia de ejemplo, aparecerá aquí.</p>
          </Empty>
        ) : (
          requests.map((request) => (
            <WatchRequestCard
              key={request.id}
              request={request}
              onOpen={onOpen}
            />
          ))
        )}
      </section>

      <section className="mor-cuid-callout" style={{ marginTop: '16px' }}>
        <h2>Tus datos son privados</h2>
        <p>
          Solo tú y las personas autorizadas pueden verlos. Puedes retirar el permiso.
        </p>
        <button type="button" className="mor-cuid-text-button" onClick={onHelp}>
          Pedir ayuda en privado
        </button>
      </section>

      <p className="mor-cuid-demo-note">
        Datos de demostración. Nada de esto se envía ni se publica.
      </p>
    </div>
  );
}
