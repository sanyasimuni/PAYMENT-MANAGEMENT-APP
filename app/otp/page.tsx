"use client";
export const dynamic = "force-dynamic";

import { Suspense } from "react";
import OtpClient from "./OtpClient";

export default function OtpPage() {
  return (
    <Suspense>
      <OtpClient />
    </Suspense>
  );
}
