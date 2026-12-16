import { buttonStyles } from './buttonStyles.js';

export function Button({ variant = 'primary', type = 'button', className, children, ...props }) {
  return <button {...props} type={type} className={buttonStyles(variant, className)}>{children}</button>;
}
