import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Button } from "@/components/ui/Button";
import { ReviewBadge } from "@/components/ui/misc";

describe("UI primitives", () => {
  it("buttons are real buttons with at least the 48px class", () => {
    render(<Button>ابدأ</Button>);
    const b = screen.getByRole("button", { name: "ابدأ" });
    expect(b).toHaveAttribute("type", "button");
    expect(b.className).toMatch(/min-h-1[2-9]/);
  });

  it("review badge never claims verification for pending content", () => {
    const { container } = render(<ReviewBadge status="pending_review" />);
    expect(container.textContent ?? "").not.toMatch(/تمت المراجعة|موثّق ومراجَع/);
  });
});
