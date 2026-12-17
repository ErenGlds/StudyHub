import process from "node:process";
import jwt from "jsonwebtoken";
import db from "../db.js";

function unauthorized(res) {
  res.set("WWW-Authenticate", "Bearer");
  return res.status(401).json({ error: "Authentication required" });
}

export function signToken(user) {
  return jwt.sign({ sub: String(user.id) }, process.env.JWT_SECRET, {
    algorithm: "HS256",
    expiresIn: process.env.JWT_EXPIRES_IN || "2h",
  });
}

export function requireAuth(req, res, next) {
  const header = req.get("Authorization");
  const match =
    typeof header === "string" ? /^Bearer (\S+)$/i.exec(header) : null;

  if (!match) {
    return unauthorized(res);
  }

  let payload;
  try {
    payload = jwt.verify(match[1], process.env.JWT_SECRET, {
      algorithms: ["HS256"],
    });
  } catch {
    return unauthorized(res);
  }

  const id = Number(payload.sub);
  const user = Number.isInteger(id)
    ? db.prepare("SELECT id, name, email FROM users WHERE id = ?").get(id)
    : undefined;

  if (!user) {
    return unauthorized(res);
  }

  req.user = user;
  next();
}
