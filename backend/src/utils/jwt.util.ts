import jwt from "jsonwebtoken";
import { logger } from "./logger.util";

export interface TokenPayload {
  userId: string;
  email: string;
  role: string;
}

export const generateAccessToken = (payload: TokenPayload): string => {
  //  Use type assertion to bypass TypeScript overload issue
  const secret = process.env.JWT_SECRET as string;
  const options: jwt.SignOptions = {
    expiresIn: process.env.JWT_ACCESS_EXPIRATION || "15m",
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
  };

  return jwt.sign(payload, secret, options);
};

export const generateRefreshToken = (payload: TokenPayload): string => {
  const secret = process.env.JWT_SECRET as string;
  const options: jwt.SignOptions = {
    expiresIn: process.env.JWT_REFRESH_EXPIRATION || "7d",
    issuer: process.env.JWT_ISSUER,
    audience: process.env.JWT_AUDIENCE,
  };

  return jwt.sign(payload, secret, options);
};

export const verifyToken = (token: string): TokenPayload | null => {
  try {
    const secret = process.env.JWT_SECRET as string;
    const options: jwt.VerifyOptions = {
      issuer: process.env.JWT_ISSUER,
      audience: process.env.JWT_AUDIENCE,
    };

    const decoded = jwt.verify(token, secret, options) as TokenPayload;
    return decoded;
  } catch (error) {
    logger.error("Token verification failed:", error);
    return null;
  }
};
