// src/app/auth/login/page.tsx

import { redirect } from "next/navigation";
import SignInPage from "./SignInPage";
import { getServerSession } from "@/lib/auth/getServerSession";

export default async function SignIn() {
  const session = await getServerSession();

  if (session) {
    redirect("/");
  }

  return <SignInPage />;
}
