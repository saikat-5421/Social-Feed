import { Suspense } from "react";
import { SignIn } from "@clerk/nextjs";

export default function SignInPage() {
  return (
    <main className="flex min-h-screen items-center justify-center bg-linear-to-br from-indigo-100 via-white to-violet-100 p-4">
      <Suspense fallback={null}>
        <SignIn
          appearance={{
            elements: {
              card: "shadow-xl rounded-2xl",
              formButtonPrimary:
                "bg-linear-to-r from-indigo-500 to-violet-500 hover:brightness-110",
            },
          }}
        />
      </Suspense>
    </main>
  );
}