import { describe, expect, it } from "vitest";
import { OAUTH_ENTRY_INTENT_KEY, readOAuthEntryIntent } from "./const";

describe("Googleログインの入室情報引き継ぎ", () => {
  it("学校IDの保存キーはGoogle認証後の入室情報に使える", () => {
    expect(OAUTH_ENTRY_INTENT_KEY).toBe("studyverse-oauth-entry-intent");
  });
  it("学校IDを検証して大文字で復元し、空の入力は個人利用として復元する", () => {
    expect(readOAuthEntryIntent('{"schoolId":" school-2026 "}')).toEqual({ schoolId: "SCHOOL-2026" });
    expect(readOAuthEntryIntent("{}")).toEqual({});
    expect(readOAuthEntryIntent('{"schoolId":"<script>"}')).toBeNull();
    expect(readOAuthEntryIntent("null")).toBeNull();
    expect(readOAuthEntryIntent("broken")).toBeNull();
    expect(readOAuthEntryIntent(null)).toBeNull();
  });
});
