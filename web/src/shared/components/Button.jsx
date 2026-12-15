export function Button({ variant = 'primary', type = 'button', className = '', children, ...props }) {
  return <button {...props} type={type} className={`button button--${variant} ${className}`}>{children}</button>;
}
