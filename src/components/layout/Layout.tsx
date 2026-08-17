import { useState } from "react";
import { Link, NavLink, Outlet, useLocation } from "react-router-dom";
import { Menu, X } from "lucide-react";

const NAV_ITEMS = [
  { to: "/", label: "Overview", end: true },
  { to: "/team", label: "Team" },
  { to: "/players", label: "Players" },
  { to: "/games", label: "Games" },
];

export function Layout() {
  const [open, setOpen] = useState(false);
  const location = useLocation();

  return (
    <div className="flex min-h-svh flex-col bg-ink text-foreground">
      <header className="sticky top-0 z-40 border-b border-line bg-ink/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6">
          <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg bg-gradient-to-br from-nba-purple to-nba-purple-dark text-lg font-black text-nba-gold ring-1 ring-nba-purple-light/40"
              aria-hidden="true"
            >
              L
            </span>
            <span className="leading-tight">
              <span className="block text-sm font-bold tracking-tight text-nba-gold">
                LAKERS
              </span>
              <span className="block text-[11px] font-medium uppercase tracking-[0.2em] text-muted">
                Analytics
              </span>
            </span>
          </Link>

          <nav className="hidden items-center gap-1 md:flex" aria-label="Primary">
            {NAV_ITEMS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `relative rounded-md px-3 py-2 text-sm font-medium transition-colors ${
                    isActive
                      ? "text-nba-gold"
                      : "text-muted hover:text-foreground"
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    {item.label}
                    {isActive ? (
                      <span
                        className="absolute inset-x-3 -bottom-[13px] h-0.5 rounded-full bg-nba-gold"
                        aria-hidden="true"
                      />
                    ) : null}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-md text-muted hover:bg-surface-2 hover:text-foreground md:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Close navigation" : "Open navigation"}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {open ? (
          <nav className="border-t border-line md:hidden" aria-label="Mobile">
            <div className="mx-auto max-w-7xl px-4 py-2">
              {NAV_ITEMS.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setOpen(false)}
                  className={({ isActive }) =>
                    `block rounded-md px-3 py-2.5 text-sm font-medium ${
                      isActive
                        ? "bg-surface-2 text-nba-gold"
                        : "text-muted hover:text-foreground"
                    }`
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </nav>
        ) : null}
      </header>

      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6 sm:py-8">
        <Outlet context={location.pathname} />
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-6 text-xs text-muted sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <p>
            Los Angeles Lakers · 2024–25 regular season · Data:{" "}
            <a
              href="https://www.nba.com/"
              target="_blank"
              rel="noreferrer"
              className="text-nba-gold hover:underline"
            >
              NBA.com
            </a>
          </p>
          <p>Built with React, TypeScript, Vite, Tailwind CSS &amp; Recharts</p>
        </div>
      </footer>
    </div>
  );
}
