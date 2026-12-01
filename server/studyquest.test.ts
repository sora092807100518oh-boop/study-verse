import { describe, expect, it } from "vitest";
import { createStudyQuestBatches } from "./db";

describe("StudyQuest matching", () => {
  it("ランダム化した待機者を4人ずつに分割し、100人を25グループにする", () => {
    const members = Array.from({ length: 100 }, (_, id) => id + 1);
    const batches = createStudyQuestBatches(members, () => 0.5);

    expect(batches).toHaveLength(25);
    expect(batches.every(batch => batch.length === 4)).toBe(true);
    expect(new Set(batches.flat()).size).toBe(100);
    expect(batches.flat().sort((a, b) => a - b)).toEqual(members);
  });

  it("6人なら4人と2人に分かれ、後半のグループはbot 2枠で補完できる", () => {
    const members = [1, 2, 3, 4, 5, 6];
    const batches = createStudyQuestBatches(members, () => 0.5);

    expect(batches.map(batch => batch.length)).toEqual([4, 2]);
    expect(batches[0]).toHaveLength(4);
    expect(4 - batches[1].length).toBe(2);
  });
});
