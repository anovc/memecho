//src\app\account\page.tsx
import { requireAuth } from "@/lib/auth/requireAuth";
import AccountInfo from "./AccountInfo";
import React from "react";
// import type { SubscriptionDTO } from "@/types/account"
// import { getPaidSubscription } from "@/lib/payments/subscriptions";

export default async function MyAccountPage(): Promise<React.JSX.Element> {
  const session = await requireAuth();

  return <AccountInfo session={session} />;
}
