"use client";

import { useEffect, useState } from "react";
import { ThemeToggle } from "./theme-toggle";
import { Button } from "@/components/ui/button";
import { FileText } from "lucide-react";
import { RESUME_URL } from "@/lib/constants";
import { trackEvent } from "@/lib/analytics";
import { ACCENT_PALETTE } from "@/lib/palette";

const navItems = [
  { label: "Home", href: "#home", id: "home" },
  { label: "About", href: "#about", id: "about" },
  { label: "Services", href: "#services", id: "services" },
  { label: "Skills", href: "#skills", id: "skills" },
  { label: "Projects", href: "#projects", id: "projects" },
  { label: "Apps", href: "#apps", id: "apps" },
  { label: "Contact", href: "#contact", id: "contact" },
];

export function Navbar() {
  const [active, setActive] = useState("home");

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setActive(entry.target.id);
          }
        });
      },
      {
        rootMargin: "-40% 0px -50% 0px",
      },
    );

    navItems.forEach((item) => {
      const section = document.getElementById(item.id);
      if (section) observer.observe(section);
    });

    return () => observer.disconnect();
  }, []);

  return (
    <header className="sticky top-0 z-50 bg-background/80 backdrop-blur-md border-b border-border/10 shadow-sm">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <span className="font-semibold text-lg tracking-tight select-none">
          Harmil<span className="text-primary font-bold">.</span>
        </span>

        <div className="flex items-center gap-4">
          <nav className="hidden md:flex gap-1.5 text-sm bg-sunken/40 p-1 rounded-xl border border-border/10 shadow-inset-sm">
            {navItems.map((item, idx) => {
              const isActive = active === item.id;
              const accent = ACCENT_PALETTE[idx % ACCENT_PALETTE.length];

              return (
                <a
                  key={item.id}
                  href={item.href}
                  className={`px-3 py-1.5 rounded-lg font-medium transition-all duration-250 select-none
                    ${
                      isActive
                        ? `shadow-inset-sm bg-secondary/90 border border-border/15 ${accent.text}`
                        : "text-muted-foreground hover:text-foreground hover:bg-background/40"
                    }
                  `}
                >
                  {item.label}
                </a>
              );
            })}
          </nav>

          <Button
            variant="outline"
            size="sm"
            asChild
            className="cursor-pointer font-medium"
          >
            <a
              href={RESUME_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackEvent("resume_view", { location: "navbar" })}
              className="flex items-center gap-2"
            >
              <FileText className="size-4 text-primary" />
              <span>Resume</span>
            </a>
          </Button>

          <div className="shadow-sm border border-border/20 rounded-lg bg-background hover:shadow-md active:shadow-inset-sm transition-all duration-200">
            <ThemeToggle />
          </div>
        </div>
      </div>
    </header>
  );
}

