import { Buffer } from "node:buffer";
import { Router } from "express";
import bcrypt from "bcrypt";
import db from "../db.js";
import { requireAuth, signToken } from "../middleware/auth.js";

const router = Router();
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_COST = 12;
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", BCRYPT_COST);

function publicUser(row) {
  return { id: row.id, name: row.name, email: row.email };
}

router.post("/register", async (req, res) => {
  const { name, email, password } = req.body ?? {};
  const errors = {};

  if (
    typeof name !== "string" ||
    name.trim().length < 1 ||
    name.trim().length > 80
  ) {
    errors.name = "Name is required (up to 80 characters)";
  }
  if (
    typeof email !== "string" ||
    email.length > 254 ||
    !EMAIL_PATTERN.test(email.trim())
  ) {
    errors.email = "Enter a valid email address";
  }
  if (typeof password !== "string" || password.length < 8) {
    errors.password = "Password must be at least 8 characters";
  } else if (Buffer.byteLength(password, "utf8") > 72) {
    errors.password = "Password must be at most 72 bytes";
  }
  if (Object.keys(errors).length > 0) {
    return res
      .status(400)
      .json({ error: "Validation failed", details: errors });
  }

  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);

  try {
    const result = db
      .prepare(
        "INSERT INTO users (name, email, password_hash) VALUES (?, ?, ?)",
      )
      .run(name.trim(), email.trim().toLowerCase(), passwordHash);
    const user = {
      id: Number(result.lastInsertRowid),
      name: name.trim(),
      email: email.trim().toLowerCase(),
    };
    res.status(201).json({ token: signToken(user), user });
  } catch (err) {
    if (err.code === "SQLITE_CONSTRAINT_UNIQUE") {
      return res
        .status(409)
        .json({ error: "An account with this email already exists" });
    }
    throw err;
  }
});

router.post("/login", async (req, res) => {
  const { email, password } = req.body ?? {};

  if (typeof email !== "string" || typeof password !== "string") {
    return res
      .status(400)
      .json({ error: "email and password are required strings" });
  }

  const row = db
    .prepare("SELECT id, name, email, password_hash FROM users WHERE email = ?")
    .get(email.trim().toLowerCase());
  const tooLong = Buffer.byteLength(password, "utf8") > 72;
  const hash = row && !tooLong ? row.password_hash : DUMMY_HASH;
  const matches = await bcrypt.compare(tooLong ? "" : password, hash);

  if (!row || tooLong || !matches) {
    res.set("WWW-Authenticate", "Bearer");
    return res.status(401).json({ error: "Invalid email or password" });
  }

  const user = publicUser(row);
  res.json({ token: signToken(user), user });
});

router.get("/me", requireAuth, (req, res) => {
  res.json(req.user);
});

export default router;
