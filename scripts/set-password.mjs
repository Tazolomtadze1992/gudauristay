#!/usr/bin/env node
/**
 * Sets an admin-panel user's password directly, without a link. The password is typed at a
 * hidden prompt, so it never appears on screen, in the shell history, or in this file.
 *
 *   node --env-file=.env.local scripts/set-password.mjs owner@example.com
 *
 * Creates the user if they don't exist yet, and marks them as the owner.
 */
import { createClient } from "@supabase/supabase-js";

const email = process.argv[2]?.trim().toLowerCase();
if (!email) {
  console.error("Usage: node --env-file=.env.local scripts/set-password.mjs <email>");
  process.exit(1);
}

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SECRET_KEY ?? process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("Supabase settings missing: run with --env-file=.env.local");
  process.exit(1);
}

/** Reads one line without echoing it when typed at a terminal; reads a piped line otherwise. */
function ask(question) {
  return new Promise((resolve) => {
    const { stdin, stdout } = process;
    stdout.write(question);
    let value = "";
    if (stdin.isTTY) stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding("utf8");
    const onData = (chunk) => {
      for (const ch of chunk) {
        if (ch === "\r" || ch === "\n" || ch === "\u0004") {
          if (stdin.isTTY) stdin.setRawMode(false);
          stdin.pause();
          stdin.off("data", onData);
          stdout.write("\n");
          return resolve(value);
        }
        if (ch === "\u0003") process.exit(130); // Ctrl+C
        if (ch === "\u007f" || ch === "\b") value = value.slice(0, -1);
        else value += ch;
      }
    };
    stdin.on("data", onData);
  });
}

const password = await ask("New password: ");
if (password.length < 8) {
  console.error("The password needs at least 8 characters.");
  process.exit(1);
}
if (process.stdin.isTTY && (await ask("Repeat it: ")) !== password) {
  console.error("The two passwords don't match.");
  process.exit(1);
}

const admin = createClient(url, key, { auth: { persistSession: false } }).auth.admin;

async function findUser() {
  for (let page = 1; ; page++) {
    const { data, error } = await admin.listUsers({ page, perPage: 200 });
    if (error) throw error;
    const user = data.users.find((u) => u.email?.toLowerCase() === email);
    if (user || data.users.length < 200) return user;
  }
}

const existing = await findUser();
const { error } = existing
  ? await admin.updateUserById(existing.id, { password, email_confirm: true, app_metadata: { owner: true } })
  : await admin.createUser({ email, password, email_confirm: true, app_metadata: { owner: true } });

if (error) {
  console.error("Could not set the password:", error.message);
  process.exit(1);
}
console.log(`Done. ${email} can now sign in with that password.`);
