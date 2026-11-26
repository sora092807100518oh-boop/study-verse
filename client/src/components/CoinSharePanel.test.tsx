import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import React from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  createTransfer: vi.fn(),
  toastError: vi.fn(),
  toastSuccess: vi.fn(),
  invalidate: vi.fn().mockResolvedValue(undefined),
}));

vi.mock("@/lib/trpc", () => ({
  trpc: {
    useUtils: () => ({
      market: {
        wallet: { invalidate: mocks.invalidate },
        history: { invalidate: mocks.invalidate },
      },
    }),
    market: {
      history: { useQuery: () => ({ data: [], isFetching: false }) },
      transfer: {
        useQuery: () => ({ data: undefined, isFetching: false, refetch: vi.fn() }),
      },
      createTransfer: {
        useMutation: () => ({ mutateAsync: mocks.createTransfer, isPending: false }),
      },
      confirmTransfer: {
        useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
      },
      sendTransfer: {
        useMutation: () => ({ mutateAsync: vi.fn(), isPending: false }),
      },
    },
  },
}));

vi.mock("sonner", () => ({
  toast: {
    error: mocks.toastError,
    success: mocks.toastSuccess,
  },
}));

import { CoinSharePanel } from "./CoinSharePanel";

describe("CoinSharePanelの送金QR", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });
  afterEach(() => {
    cleanup();
  });

  it("送る人が発行ボタンを押すとQRコードを表示する", async () => {
    mocks.createTransfer.mockResolvedValue({
      token: "0123456789abcdef0123456789abcdef",
      expiresAt: new Date(Date.now() + 60_000),
    });

    render(<CoinSharePanel balance={100} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "シェア" }));
    fireEvent.click(screen.getByRole("button", { name: "送金QRを表示" }));

    await waitFor(() => {
      expect(screen.getByTestId("coin-transfer-qr")).toBeTruthy();
      expect(screen.getByRole("img", { name: "コイン送金用QRコード" })).toBeTruthy();
    });
    expect(mocks.createTransfer).toHaveBeenCalledTimes(1);
  });

  it("発行結果が空の場合はQRを表示せずエラーを案内する", async () => {
    mocks.createTransfer.mockResolvedValue({ token: "" });

    render(<CoinSharePanel balance={100} onClose={vi.fn()} />);
    fireEvent.click(screen.getByRole("button", { name: "シェア" }));
    fireEvent.click(screen.getByRole("button", { name: "送金QRを表示" }));

    await waitFor(() => {
      expect(screen.getByRole("alert").textContent).toContain("送金QRの発行結果を確認できませんでした");
    });
    expect(screen.queryByTestId("coin-transfer-qr")).toBeNull();
    expect(mocks.toastError).toHaveBeenCalled();
  });
});
