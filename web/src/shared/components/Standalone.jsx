// Página independiente, centrada y sin layout (inicio público, 404).
export function Standalone({ children }) {
  return <main className="mx-auto my-[10vh] max-w-[720px] p-8">{children}</main>;
}
