import Link from "next/link";
import { CherryMascot } from "@/components/site/cherry";

export default function NotFound() {
  return (
    <main className="container-page flex flex-1 flex-col items-center justify-center py-24 text-center">
      <CherryMascot className="size-28" />
      <h1 className="mt-6 text-4xl">Ova strana ne postoji</h1>
      <p className="mt-3 max-w-md text-lg text-pit-muted">Možda je adresa pogrešno upisana ili je strana premeštena.</p>
      <Link href="/" className="btn btn-primary mt-8">
        Na početnu stranu
      </Link>
    </main>
  );
}
