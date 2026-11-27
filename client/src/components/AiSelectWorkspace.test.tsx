import React from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";

const hooks = vi.hoisted(() => ({ recordAnswer: vi.fn().mockResolvedValue({ success: true }), completeAiSelect: vi.fn().mockResolvedValue({ success: true }), saveLearningSession: vi.fn().mockResolvedValue({ success: true, saved: true }), invalidateMonster: vi.fn().mockResolvedValue(undefined) }));
vi.mock("@/lib/trpc", () => ({ trpc: { useUtils: () => ({ monster: { dashboard: { invalidate: hooks.invalidateMonster } } }), wordbooks: { list: { useQuery: () => ({ data: [{ id: 9, title: "教室英単語", subject: "english", words: [{ id: 101, front: "observe", back: "観察する", reading: null }, { id: 102, front: "retain", back: "保持する", reading: null }] }], isLoading: false }) } }, learning: { recordAnswer: { useMutation: () => ({ mutateAsync: hooks.recordAnswer, isPending: false }) }, completeAiSelect: { useMutation: () => ({ mutateAsync: hooks.completeAiSelect, isPending: false }) }, saveLearningSession: { useMutation: () => ({ mutateAsync: hooks.saveLearningSession, isPending: false }) } } } }));
vi.mock("sonner", () => ({ toast: { error: vi.fn(), success: vi.fn() } }));
import { AiSelectWorkspace } from "./AiSelectWorkspace";
afterEach(() => { cleanup(); hooks.recordAnswer.mockClear(); hooks.completeAiSelect.mockClear(); hooks.saveLearningSession.mockClear(); hooks.invalidateMonster.mockClear(); vi.useRealTimers(); });
function swipeRight(card: HTMLElement, pointerId: number) { fireEvent.pointerDown(card, { pointerId, clientX: 100, clientY: 200 }); fireEvent.pointerMove(card, { pointerId, clientX: 190, clientY: 200 }); fireEvent.pointerUp(card, { pointerId, clientX: 190, clientY: 200 }); }
function openAiSelect() { fireEvent.click(screen.getByRole("button", { name: /AI Select 10/ })); fireEvent.click(screen.getByRole("button", { name: "このセットを始める" })); }
describe("AIトレーニング専用画面", () => {
  it("教材から学習セットを開始し、右スワイプをAIセレクトとして記録する", async () => {
    render(<AiSelectWorkspace onBack={vi.fn()} />);
    expect(screen.getByRole("heading", { name: "AIトレーニング" })).toBeTruthy();
    openAiSelect();
    expect(screen.getAllByText(/observe|retain/).length).toBeGreaterThan(0);
    swipeRight(screen.getByLabelText("AIセレクトカードをスワイプ"), 1);
    await waitFor(() => expect(hooks.recordAnswer).toHaveBeenCalledWith(expect.objectContaining({ mode: "ai_select", isCorrect: true })));
    expect(screen.getAllByText(/observe|retain/).length).toBeGreaterThan(0);
    swipeRight(screen.getByLabelText("AIセレクトカードをスワイプ"), 2);
    await waitFor(() => expect(hooks.completeAiSelect).toHaveBeenCalledWith({ subject: "english" }));
    expect(hooks.invalidateMonster).toHaveBeenCalledOnce();
  });
  it("カードを右へスワイプすると覚えたとして記録し、次のカードへ進む", async () => {
    vi.useFakeTimers();
    render(<AiSelectWorkspace onBack={vi.fn()} />);
    openAiSelect();
    swipeRight(screen.getByLabelText("AIセレクトカードをスワイプ"), 1);
    await act(async () => { await vi.advanceTimersByTimeAsync(320); });
    expect(hooks.recordAnswer).toHaveBeenCalledWith(expect.objectContaining({ mode: "ai_select", isCorrect: true }));
    expect(screen.getByLabelText("AIセレクトカードをスワイプ")).toBeTruthy();
  });
});
