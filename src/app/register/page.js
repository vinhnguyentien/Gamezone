import { Suspense } from "react";
import AuthForm from "@/components/AuthForm";

export const metadata = { title: "Đăng ký – GameZone" };

export default function RegisterPage() {
  return (
    <Suspense>
      <AuthForm mode="register" />
    </Suspense>
  );
}
