//src\app\account\AccountInfo.tsx

"use client";

import { useRouter } from "next/navigation";
import { authClient, Session } from "@/lib/auth-client";
// import type { SubscriptionDTO } from "@/types/account";
import { Mail, CreditCard, LifeBuoy, LogOut } from "lucide-react";
import Link from "next/link";
import { toast } from "react-hot-toast";

export default function AccountInfo({ session }: { session: Session }) {
  const user = session.user!;
  const router = useRouter();
  // Derive what to show
  // const isFree = true;
  const planName = "Free Tier";
  // const renewDate =
  //   !isFree && subscription.currentPeriodEnd
  //     ? new Date(subscription.currentPeriodEnd).toLocaleDateString("en-GB", {
  //         day: "numeric",
  //         month: "short",
  //         year: "numeric",
  //       })
  //     : null;

  // Handler to kick off provider portal
  // const handleManage = async () => {
  //   const res = await fetch("/api/billing/portal", { method: "POST" });
  //   const json = await res.json();

  //   if (!res.ok) {
  //     return toast.error(json.error ?? "Unable to open billing portal");
  //   }

  //   // Stripe (etc.) will return { url }
  //   if (json.url) {
  //     window.location.href = json.url;
  //   } else if (json.success) {
  //     // PayProGlobal: they emailed a login link
  //     toast.success(
  //       "A one-time login link to payment provider has been sent to your email."
  //     );
  //   }
  // };

  const handleSignOut = async () => {
    const { error } = await authClient.signOut();
    if (error) {
      toast.error(error.message ?? "Failed to sign out");
    } else {
      toast.success("Signed out");
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      {/* Header */}
      <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-box p-6 mb-6">
        <h1 className="text-2xl font-bold">My Account</h1>
        <p className="opacity-80">Manage your subscription & billing</p>
      </div>

      <div className="card bg-base-100 shadow-xl">
        <div className="card-body p-4 md:p-6 space-y-4">
          {/* Email */}
          <div className="flex items-center gap-4 bg-base-200 p-4 rounded-box">
            <div className="bg-primary/10 p-3 rounded-full">
              <Mail className="text-primary" size={24} />
            </div>
            <div className="overflow-hidden">
              <div className="text-sm opacity-70">Email Address</div>
              <div className="font-medium truncate">{user.email}</div>
            </div>
          </div>

          {/* Plan & actions */}
          <div className="flex sm:flex-row items-start sm:items-center gap-4 bg-base-200 p-4 rounded-box">
            <div className="bg-success/10 p-3 rounded-full">
              <CreditCard className="text-success" size={24} />
            </div>
            <div className="flex-grow">
              <div className="text-sm opacity-70">Current Plan</div>
              <div className="font-medium">{planName}</div>
              {/* {!isFree && (
                <div className="text-xs opacity-70 mt-1">
                  Renews on {renewDate}
                </div>
              )} */}
            </div>
            
            {/*Temp link to upgrade*/} 
            {/* <Link
              href="/subscribe"
              className="btn btn-sm btn-outline btn-success mt-2 sm:mt-0"
            >
              Upgrade
            </Link> */}
            {/* {isFree ? (
              <Link
                href="/subscribe"
                className="btn btn-sm btn-outline btn-success mt-2 sm:mt-0"
              >
                Upgrade
              </Link>
            ) : (
              <button
                onClick={handleManage}
                className="btn btn-sm btn-outline btn-success mt-2 sm:mt-0"
              >
                Manage Subscription
              </button>
            )} */}
          </div>

          <div className="divider my-4 md:my-6" />

          {/* Support & Sign out */}
          <div className="flex flex-col gap-3">
            <Link
              href="/support"
              className="btn btn-outline justify-start gap-2 hover:bg-base-200"
            >
              <LifeBuoy size={20} />
              Contact Support
            </Link>
            <button
              onClick={handleSignOut}
              className="btn btn-outline btn-error justify-start gap-2"
            >
              <LogOut size={20} />
              Sign Out
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
