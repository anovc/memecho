// src/app/support/page.tsx
import React from "react";
import { requireAuth } from "@/lib/auth/requireAuth";
import SupportForm from "./SupportForm";

export default async function SupportPage() {
  const session = await requireAuth();
  const userEmail = session.user?.email || "";
  
  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-4 sm:py-6">
      
      <div className="bg-gradient-to-r from-primary to-secondary text-white rounded-box p-6 mb-6">
        <h1 className="text-2xl font-bold">Support</h1>
        <p className="opacity-80">{"We're here to help you"}</p>
      </div>
      
      <div className="card bg-base-100 shadow-xl">
        <div className="card-body p-4 md:p-6">
          <SupportForm userEmail={userEmail} />
        </div>
      </div>
    </div>
  );
}