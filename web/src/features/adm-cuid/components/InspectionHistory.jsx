export default function InspectionHistory({ lines }) {
  if (!lines.length) {
    return <p className="m-0 text-muted">Aún no hay inspecciones en este ejemplo.</p>;
  }

  return (
    <ul className="m-0 grid list-none gap-2 p-0">
      {lines.map((line, index) => (
        <li key={`${index}-${line}`} className="border-t border-line py-3">{line}</li>
      ))}
    </ul>
  );
}
