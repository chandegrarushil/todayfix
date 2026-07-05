/**
 * JSON Web Token (JWT) Utility
 * Encapsulates signing and verifying JWTs for user authentication.
 */

import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const SECRET = process.env.JWT_SECRET || "todayfix_jwt_default_secret_key_change_me";
const EXPIRES_IN = process.env.JWT_EXPIRES_IN || "7d";

export interface TokenPayload {
  userId: number;
  role: string;
}

/**
 * Signs a new JWT token for a given user ID and role.
 * @param payload Object containing userId and user role
 */
export const generateToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, SECRET, { expiresIn: EXPIRES_IN as any });
};

/**
 * Verifies a JWT token and returns the decoded payload.
 * @param token The token string
 */
export const verifyToken = (token: string): TokenPayload => {
  return jwt.verify(token, SECRET) as TokenPayload;
};
