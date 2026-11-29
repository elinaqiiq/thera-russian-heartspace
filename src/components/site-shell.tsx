import { Link } from "@tanstack/react-router";
import { UserRound, Menu, MessageSquareHeart, X, Sparkles } from "lucide-react";
import { useRef, useState, type ReactNode } from "react";
import { navItems } from "@/lib/site";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "./theme-toggle";

export function SiteShell({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const menuButton = useRef<HTMLButtonElement>(null);
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a className="skip-link" href="#main-content">
        Перейти к содержанию
      </a>
      <header
        className="site-header"
        onKeyDown={(event) => {
          if (event.key === "Escape" && open) {
            setOpen(false);
            menuButton.current?.focus();
          }
        }}
      >
        <div className="container-site flex h-18 items-center justify-between gap-2 sm:gap-3 xl:gap-5">
          <Link
            to="/"
            className="brand shrink-0 max-[359px]:text-base"
            onClick={() => setOpen(false)}
          >
            <span className="brand-icon max-[359px]:mr-1.5 max-[359px]:size-7">
              <Sparkles size={20} />
            </span>
            Therapy<span className="text-accent">AI</span>
          </Link>
          <nav className="hidden items-center gap-1 lg:flex" aria-label="Основное меню">
            {navItems.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                className="nav-link"
                activeProps={{ className: "nav-link-active" }}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex shrink-0 items-center gap-0.5 sm:gap-1.5">
            <Button
              asChild
              variant="soft"
              className="h-11 gap-1.5 border-accent/50 bg-secondary px-2.5 font-semibold xl:px-4"
            >
              <Link to="/feedback" aria-label="Оставить отзыв" onClick={() => setOpen(false)}>
                <MessageSquareHeart aria-hidden="true" className="max-[359px]:hidden" />
                <span className="xl:hidden">Отзыв</span>
                <span className="hidden xl:inline">Обратная связь</span>
              </Link>
            </Button>
            <Button asChild variant="soft" className="hidden h-11 px-3 lg:inline-flex xl:px-4">
              <Link to="/journal" aria-label="Мой профиль">
                <UserRound aria-hidden="true" />
                <span className="hidden xl:inline">Мой профиль</span>
              </Link>
            </Button>
            <ThemeToggle />
            <Button
              ref={menuButton}
              className="size-11 lg:hidden"
              variant="ghost"
              size="icon"
              aria-label={open ? "Закрыть меню" : "Открыть меню"}
              aria-expanded={open}
              aria-controls="mobile-navigation"
              onClick={() => setOpen((value) => !value)}
            >
              {open ? <X /> : <Menu />}
            </Button>
          </div>
        </div>
        <nav
          id="mobile-navigation"
          className={open ? "container-site mobile-navigation grid gap-1 pb-4 lg:hidden" : "hidden"}
          aria-label="Мобильное меню"
        >
          {[...navItems, { to: "/journal", label: "Мой профиль" } as const].map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setOpen(false)}
              className="mobile-link"
              activeProps={{ className: "nav-link-active" }}
            >
              {item.label}
            </Link>
          ))}
        </nav>
      </header>
      <main id="main-content" tabIndex={-1}>
        {children}
      </main>
      <footer className="border-t border-border/70 py-9">
        <div className="container-site flex flex-col gap-5 text-xs text-muted-foreground md:flex-row md:items-center md:justify-between">
          <Link to="/" className="brand text-base">
            Therapy<span className="text-accent">AI</span>
          </Link>
          <Link to="/how-it-works" className="hover:text-foreground">
            Как это работает
          </Link>
          <Link to="/support" className="hover:text-foreground">
            Поддержка и безопасность
          </Link>
          <Link to="/feedback" className="hover:text-foreground">
            Обратная связь
          </Link>
        </div>
      </footer>
    </div>
  );
}
export function PageIntro({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <section className="container-site pb-10 pt-14 md:pb-14 md:pt-20">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="page-title mt-4">{title}</h1>
      <div className="mt-5 max-w-2xl text-lg leading-8 text-muted-foreground">{children}</div>
    </section>
  );
}
