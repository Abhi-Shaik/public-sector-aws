// src/app/(auth)/confirm-signup/page.tsx

import { ConfirmSignupForm } from "@/components/features/ConfirmSignupForm";
import Link from "next/link";
import { Suspense } from "react";

// Use a Suspense boundary because the form uses useSearchParams
function ConfirmPageContent() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24 bg-gray-50">
      <div className="w-full max-w-md p-8 space-y-8 bg-white rounded-lg shadow-md">
        <h1 className="text-2xl font-bold text-center">Verify Your Account</h1>
        <p className="text-center text-sm text-gray-600">
          A verification code has been sent to your email address.
        </p>
        <ConfirmSignupForm />
         <p className="text-center text-sm">
          Remember your password? <Link href="/login" className="font-medium text-indigo-600 hover:text-indigo-500">Log in</Link>
        </p>
      </div>
    </main>
  );
}

export default function ConfirmSignupPage() {
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <ConfirmPageContent />
    </Suspense>
  );
}
