import { redirect } from "next/navigation";
import { getCurrentUser } from "@/lib/auth";
import CheckoutClient from "./CheckoutClient";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Secure Checkout | UNITRAPAY",
  description: "Complete your Business Pro subscription upgrade safely.",
};

export default async function CheckoutPage() {
  const user = await getCurrentUser();

  if (!user) {
    // Redirect to login if user is not authenticated
    // The LoginClient will use the 'next' parameter to redirect back here after login
    redirect(`/login?next=${encodeURIComponent("/checkout?plan=business")}`);
  }

  return <CheckoutClient />;
}
