// src/components/NavbarContent.tsx
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Session } from "@/lib/auth-client";

type NavbarContentProps = {
  session: Session | null;
};

export default function NavbarContent({ session }: NavbarContentProps) {
  const pathname = usePathname();
  const isLoginPage = pathname === "/login" || pathname === "/auth/login";


  return (
    <header className="bg-base-100 shadow">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="navbar px-0">
          <div className="navbar-start">
            <Link href="/" className="text-primary text-2xl font-bold">
              MemEcho
            </Link>
          </div>

          {session && (
            <div className="navbar-center hidden lg:flex">
              <ul className="menu menu-horizontal px-1 gap-6">
                <li>
                  <Link
                    href="/"
                    className="text-base-content hover:text-primary"
                  >
                    Dashboard
                  </Link>
                </li>
                <li>
                  <Link
                    href="/explore"
                    className="text-base-content hover:text-primary"
                  >
                    Explore
                  </Link>
                </li>
                <li>
                  <Link
                    href="/account"
                    className="text-base-content hover:text-primary"
                  >
                    Account
                  </Link>
                </li>
              </ul>
            </div>
          )}

          <div className="navbar-end flex items-center gap-2">
            {(() => {
              if (!session && !isLoginPage) {
                return (
                  <Link href="/auth/login" className="btn btn-outline">
                    Sign Up / Log In
                  </Link>
                );
              }
              
              if (session) {
                return (
                  <Link href="/study" className="btn btn-primary">
                    Study
                  </Link>
                );
              }
              return null;
            })()}

            {session && (
              <div className="dropdown dropdown-end lg:hidden">
                <label tabIndex={0} className="btn btn-ghost btn-sm p-2">
                  <Menu />
                </label>
                <ul
                  tabIndex={0}
                  className="menu menu-lg dropdown-content mt-3 z-[1] p-2 shadow bg-base-100 rounded-box w-52"
                >
                  <li onClick={() => (document.activeElement as HTMLElement)?.blur()}>
                    <Link href="/">Decks</Link>
                  </li>
                  <li onClick={() => (document.activeElement as HTMLElement)?.blur()}>
                    <Link href="/account">Account</Link>
                  </li>
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}
