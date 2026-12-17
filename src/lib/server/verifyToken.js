// Xác minh Firebase ID token bằng thư viện jose, theo hướng dẫn chính thức của Firebase:
// https://firebase.google.com/docs/auth/admin/verify-id-tokens#verify_id_tokens_using_a_third-party_jwt_library
// (Không dùng firebase-admin/auth vì nó kéo theo thư viện lỗi trên một số phiên bản Node của Vercel.)
import { createRemoteJWKSet, jwtVerify } from "jose";

const JWKS = createRemoteJWKSet(
  new URL("https://www.googleapis.com/service_accounts/v1/jwk/securetoken@system.gserviceaccount.com")
);

const projectId = process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;

export async function verifyIdToken(token) {
  const { payload } = await jwtVerify(token, JWKS, {
    issuer: `https://securetoken.google.com/${projectId}`,
    audience: projectId,
    algorithms: ["RS256"],
  });
  if (!payload.sub) throw new Error("Token không có mã người dùng");
  if (typeof payload.auth_time === "number" && payload.auth_time * 1000 > Date.now() + 5 * 60 * 1000) {
    throw new Error("Thời điểm đăng nhập không hợp lệ");
  }
  return {
    uid: payload.sub,
    email: payload.email ?? "",
    email_verified: Boolean(payload.email_verified),
    // Cách đăng nhập của phiên này: "password" (email + mật khẩu), "google.com"...
    provider: payload.firebase?.sign_in_provider ?? "",
  };
}
