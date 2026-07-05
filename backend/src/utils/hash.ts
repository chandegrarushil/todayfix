/**
 * Password Hashing Utility
 * Provides functions to hash passwords using Bcrypt and compare plain text passwords.
 */

import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

/**
 * Hashes a plain password using bcrypt.
 * @param password The plain text password
 */
export const hashPassword = async (password: string): Promise<string> => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 * Compares a plain password with a hashed password.
 * @param password The plain text password
 * @param hash The hashed password stored in the database
 */
export const comparePassword = async (password: string, hash: string): Promise<boolean> => {
  return await bcrypt.compare(password, hash);
};
