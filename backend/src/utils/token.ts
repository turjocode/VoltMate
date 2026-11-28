import { createHmac, timingSafeEqual } from "crypto";

interface TokenPayload {
  userId: string;
  role: "seeker" | "provider" | "admin";
  iat: number;
  exp: number;
}

const getSecret = (): string => {
  const secret = process.env.JWT_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET must be at least 32 characters");
  }

  return secret;
};

export const generateToken = (
  userId: string,
  role: TokenPayload["role"]
): string => {
  const now = Math.floor(Date.now() / 1000);

  const header = {
    alg: "HS256",
    typ: "JWT",
  };

  const payload: TokenPayload = {
    userId,
    role,
    iat: now,
    exp: now + 60 * 60 * 24, // 24 hours
  };

  const encode = (data: object): string =>
    Buffer.from(JSON.stringify(data)).toString("base64url");

  const unsignedToken = `${encode(header)}.${encode(payload)}`;

  const signature = createHmac("sha256", getSecret())
    .update(unsignedToken)
    .digest("base64url");

  return `${unsignedToken}.${signature}`;
};

export const verifyToken = (token: string): TokenPayload => {
  const parts = token.split(".");

  if (parts.length !== 3) {
    throw new Error("Invalid token");
  }

  const [encodedHeader, encodedPayload, signature] = parts;

  const unsignedToken = `${encodedHeader}.${encodedPayload}`;

  const expectedSignature = createHmac("sha256", getSecret())
    .update(unsignedToken)
    .digest();

  const receivedSignature = Buffer.from(signature, "base64url");

  if (
    receivedSignature.length !== expectedSignature.length ||
    !timingSafeEqual(receivedSignature, expectedSignature)
  ) {
    throw new Error("Invalid token signature");
  }

  const header = JSON.parse(
    Buffer.from(encodedHeader, "base64url").toString()
  );

  if (header.alg !== "HS256" || header.typ !== "JWT") {
    throw new Error("Invalid token algorithm");
  }

  const payload: TokenPayload = JSON.parse(
    Buffer.from(encodedPayload, "base64url").toString()
  );

  if (
    !payload.userId ||
    !["seeker", "provider", "admin"].includes(payload.role) ||
    !Number.isFinite(payload.exp) ||
    payload.exp <= Math.floor(Date.now() / 1000)
  ) {
    throw new Error("Invalid or expired token");
  }

  return payload;
};