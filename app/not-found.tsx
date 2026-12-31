import Link from "next/link";

export default function NotFound() {
  return (
    <main>
      <h1>No encontramos esta página</h1>
      <p>Puede que el enlace esté incompleto o que la página ya no exista.</p>
      <p>
        <Link href="/">Volver al inicio</Link>
      </p>
    </main>
  );
}
