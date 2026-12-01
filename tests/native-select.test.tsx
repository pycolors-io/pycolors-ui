import { createRef } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { expect, it, vi } from "vitest";
import { NativeSelect } from "../src/index.js";
import { expectNoA11yViolations } from "./a11y.js";

it("keeps the native form, label, ref, validation and reset semantics", async () => {
  const ref = createRef<HTMLSelectElement>();
  const onChange = vi.fn();
  const { container, rerender } = render(
    <form>
      <label htmlFor="status">Status</label>
      <NativeSelect
        ref={ref}
        id="status"
        name="status"
        required
        defaultValue=""
        className="h-12"
        aria-describedby="hint"
        onChange={onChange}
      >
        <option value="">Choose a status</option>
        <optgroup label="Project">
          <option value="active">Active</option>
        </optgroup>
      </NativeSelect>
      <p id="hint">Choose a project status.</p>
    </form>,
  );
  const field = screen.getByRole("combobox", { name: "Status" });
  expect(ref.current).toBe(field);
  expect(field).toHaveAttribute("data-slot", "native-select");
  expect(field).toHaveAccessibleDescription("Choose a project status.");
  expect(field).toHaveClass("h-12");
  expect(field).not.toHaveClass("h-10");
  expect(ref.current!.validity.valueMissing).toBe(true);
  fireEvent.change(field, { target: { value: "active" } });
  expect(onChange).toHaveBeenCalledOnce();
  const form = ref.current!.form!;
  expect(new FormData(form).get("status")).toBe("active");
  form.reset();
  expect(field).toHaveValue("");
  await expectNoA11yViolations(container);
  rerender(
    <NativeSelect
      disabled
      aria-label="Status"
      aria-invalid="true"
      value="active"
      onChange={onChange}
    >
      <option value="active">Active</option>
    </NativeSelect>,
  );
  expect(screen.getByRole("combobox")).toBeDisabled();
  expect(screen.getByRole("combobox")).toHaveAttribute("aria-invalid", "true");
});

it("preserves native listbox and repeated-value submission with multiple or numeric size", () => {
  const { container, rerender } = render(
    <form>
      <NativeSelect
        name="owners"
        aria-label="Owners"
        multiple
        defaultValue={["ada", "sam"]}
      >
        <option value="ada">Ada</option>
        <option value="sam">Sam</option>
      </NativeSelect>
    </form>,
  );
  const list = screen.getByRole("listbox", { name: "Owners" });
  expect(list).toHaveValue(["ada", "sam"]);
  expect(
    new FormData(container.querySelector("form")!).getAll("owners"),
  ).toEqual(["ada", "sam"]);
  expect(container.querySelector("svg")).toBeNull();
  rerender(
    <NativeSelect aria-label="Owners" size={3}>
      <option>Ada</option>
    </NativeSelect>,
  );
  expect(screen.getByRole("listbox")).toHaveAttribute("size", "3");
  expect(container.querySelector("svg")).toBeNull();
});
