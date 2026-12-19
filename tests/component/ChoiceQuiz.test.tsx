import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { ChoiceQuiz } from "@/components/ui/ChoiceQuiz";

const items = [
  { prompt: "كم عدد الصلوات المفروضة؟", options: ["ثلاث", "خمس", "سبع"], answerIndex: 1, explanation: "خمس صلوات في اليوم والليلة." },
  { prompt: "سؤال ثانٍ", options: ["أ", "ب"], answerIndex: 0, explanation: "شرح." },
];

describe("ChoiceQuiz", () => {
  it("encourages a retry on a wrong answer without revealing the answer", async () => {
    render(<ChoiceQuiz items={items} shuffleOptions={false} />);
    await userEvent.click(screen.getByRole("button", { name: /ثلاث/ }));
    expect(screen.getByText("لنحاول مرة أخرى بلطف")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /ثلاث/ })).toBeDisabled();
    expect(screen.queryByText("خمس صلوات في اليوم والليلة.")).not.toBeInTheDocument();
  });

  it("shows the explanation on the right answer and reports first-try score at the end", async () => {
    const onFinish = vi.fn();
    render(<ChoiceQuiz items={items} shuffleOptions={false} onFinish={onFinish} />);
    await userEvent.click(screen.getByRole("button", { name: /ثلاث/ }));
    await userEvent.click(screen.getByRole("button", { name: /خمس/ }));
    expect(screen.getByText("خمس صلوات في اليوم والليلة.")).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "التالي" }));
    await userEvent.click(screen.getByRole("button", { name: /^أ/ }));
    await userEvent.click(screen.getByRole("button", { name: "التالي" }));
    expect(onFinish).toHaveBeenCalledWith(1, 2);
    expect(screen.getByText("أجبت إجابة صحيحة عن 1 من 2")).toBeInTheDocument();
  });
});
