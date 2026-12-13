export const instant = false;

import type { ReactNode } from "react";
import CustomerAccessGate from "@/components/customer-access-gate";
import { hasCustomerAccess } from "@/lib/customer-access";

export default async function GeneratorLayout({
  children,
}: {
  children: ReactNode;
}) {
  const authorized = await hasCustomerAccess();

  if (!authorized) {
    return <CustomerAccessGate />;
  }

  return children;
}
