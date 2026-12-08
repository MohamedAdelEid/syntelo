import { NotFoundMessage } from "./_components/not-found-message";

export default function NotFound() {
  return (
    <main className="container flex min-h-dvh flex-col justify-center gap-4">
      <NotFoundMessage />
    </main>
  );
}
