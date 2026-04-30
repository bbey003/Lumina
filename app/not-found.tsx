import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex-1 flex items-center justify-center px-6 py-20 relative">
      <div className="absolute inset-0 grid-bg opacity-30 pointer-events-none" aria-hidden />
      <div className="relative text-center max-w-md">
        <div className="text-8xl font-bold gradient-text mb-4">404</div>
        <h1 className="text-3xl font-bold mb-4">We can&apos;t find that page</h1>
        <p className="text-zinc-400 mb-8">
          The link you followed may be broken, or the page may have been moved.
        </p>
        <div className="flex gap-3 justify-center flex-wrap">
          <Link href="/" className="btn-primary">
            <Compass className="w-4 h-4" /> Back home
          </Link>
          <Link href="/contact" className="btn-secondary">
            Report a broken link
          </Link>
        </div>
      </div>
    </div>
  );
}
