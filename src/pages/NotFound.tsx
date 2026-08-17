import { Link } from "react-router-dom";

export function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center py-24 text-center">
      <p className="text-6xl font-black text-nba-gold">404</p>
      <h1 className="mt-4 text-xl font-bold text-foreground">Page not found</h1>
      <p className="mt-2 text-sm text-muted">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/"
        className="mt-6 rounded-lg bg-nba-purple px-4 py-2 text-sm font-semibold text-foreground transition-colors hover:bg-nba-purple-light"
      >
        Back to overview
      </Link>
    </div>
  );
}
