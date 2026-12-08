import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Badge } from "./badge";

describe("Badge", () => {
  it("renders its content", () => {
    render(<Badge>New</Badge>);

    expect(screen.getByText("New")).toBeInTheDocument();
  });

  it("applies the requested variant", () => {
    render(<Badge variant="outline">Outline</Badge>);

    expect(screen.getByText("Outline")).toHaveClass("border-border");
  });
});
