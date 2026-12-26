import { Card } from '../../../shared/components/Card.jsx';

// Muestra el estado de una lista cuando no hay contenido que dibujar.
// `state`: 'loading' | 'error' | 'empty'.
export function ListState({ state, loadingText, errorText, emptyText }) {
  if (state === 'loading') {
    return (
      <Card>
        <p role="status" className="m-0 text-muted">{loadingText}</p>
      </Card>
    );
  }

  if (state === 'error') {
    return (
      <Card>
        <p role="alert" className="m-0 text-danger">{errorText}</p>
      </Card>
    );
  }

  return (
    <Card>
      <p className="m-0 text-muted">{emptyText}</p>
    </Card>
  );
}
