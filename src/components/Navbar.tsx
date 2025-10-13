// components/Navbar.tsx
import NavbarContent from "./NavbarContent";
import { getServerSession } from "@/lib/auth/getServerSession";

export default async function Navbar() {
  const session = await getServerSession();

  return (
    <NavbarContent session={session} />
  );
} 