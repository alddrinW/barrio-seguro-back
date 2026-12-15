export function Status({ children, tone = 'neutral' }) { return <span className={`status status--${tone}`}>{children}</span>; }
export function Loading({ message = 'Cargando…' }) { return <p role="status" className="feedback">{message}</p>; }
export function Empty({ title = 'No hay resultados', children }) { return <section className="feedback"><h2>{title}</h2>{children}</section>; }
export function ErrorMessage({ children }) { return <p role="alert" className="feedback error-text">{children}</p>; }
