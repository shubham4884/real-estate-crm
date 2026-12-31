const bcrypt = require('bcryptjs');

const SALT_ROUNDS = 12;

/**
 * Hashes a plain-text password using bcrypt.
 * @param {string} plainPassword - The plain-text password.
 * @returns {Promise<string>} The hashed password.
 */
async function hashPassword(plainPassword) {
  return bcrypt.hash(plainPassword, SALT_ROUNDS);
}

/**
 * Compares a plain-text password against a hashed password.
 * @param {string} plainPassword - The plain-text password.
 * @param {string} hashedPassword - The stored bcrypt hash.
 * @returns {Promise<boolean>} true if the passwords match, false otherwise.
 */
async function comparePassword(plainPassword, hashedPassword) {
  return bcrypt.compare(plainPassword, hashedPassword);
}

module.exports = {
  hashPassword,
  comparePassword,
  SALT_ROUNDS,
};