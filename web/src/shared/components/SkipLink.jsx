export function SkipLink({ href, children = 'Saltar al contenido' }) {
  return (
    <a
      href={href}
      className="absolute -top-25 left-3 z-[3] bg-white p-3 focus:top-3"
    >
      {children}
    </a>
  );
}
