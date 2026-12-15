export function Card({ children, className = '', ...props }) {
  return <section {...props} className={`card ${className}`}>{children}</section>;
}
