// コンペ開催者の認証（暫定）
// 開催者用パスワードを入力した人だけがコンペを作成できる。
// 認証済みの印として、パスワードのハッシュ値を httpOnly Cookie に保存する（Cookie を偽造しても通らない）。
// TODO: 認証実装後は profiles.role = 'admin' による権限判定に置き換える

import { createHash, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";

const COOKIE_NAME = "contest_organizer";
/** 認証の有効期間（秒） */
const MAX_AGE = 60 * 60 * 8;

/** 開催者用パスワード（暫定値。環境変数で上書きできる） */
function expectedPassword(): string {
  return process.env.CONTEST_ORGANIZER_PASSWORD || "appr2026";
}

function hash(value: string): Buffer {
  return createHash("sha256").update(`photorhythm:contest-organizer:${value}`).digest();
}

function matches(a: Buffer, b: Buffer): boolean {
  return a.length === b.length && timingSafeEqual(a, b);
}

/** パスワードを検証し、正しければ認証 Cookie を発行する */
export async function unlockOrganizer(password: string): Promise<boolean> {
  const expected = hash(expectedPassword());
  if (!matches(hash(password), expected)) return false;
  (await cookies()).set(COOKIE_NAME, expected.toString("hex"), {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/contests",
    maxAge: MAX_AGE,
  });
  return true;
}

/** 開催者として認証済みか */
export async function isOrganizer(): Promise<boolean> {
  const value = (await cookies()).get(COOKIE_NAME)?.value;
  if (!value || !/^[0-9a-f]{64}$/.test(value)) return false;
  return matches(Buffer.from(value, "hex"), hash(expectedPassword()));
}

/** 認証を解除する */
export async function lockOrganizer(): Promise<void> {
  (await cookies()).delete({ name: COOKIE_NAME, path: "/contests" });
}
