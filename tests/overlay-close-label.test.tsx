import {
  fireEvent,
  render,
  screen,
  waitFor,
  within,
} from "@testing-library/react";
import { createRef } from "react";
import { describe, expect, it } from "vitest";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogTitle,
  DialogTrigger,
  Sheet,
  SheetClose,
  SheetContent,
  SheetDescription,
  SheetTitle,
  SheetTrigger,
} from "../src/index.js";
import { expectNoA11yViolations } from "./a11y.js";

const overlays = [
  {
    name: "Dialog",
    Root: Dialog,
    Trigger: DialogTrigger,
    Content: DialogContent,
    Title: DialogTitle,
    Description: DialogDescription,
    Close: DialogClose,
  },
  {
    name: "Sheet",
    Root: Sheet,
    Trigger: SheetTrigger,
    Content: SheetContent,
    Title: SheetTitle,
    Description: SheetDescription,
    Close: SheetClose,
  },
] as const;

describe.each(overlays)(
  "$name built-in close control",
  ({ Root, Trigger, Content, Title, Description, Close }) => {
    it.each([undefined, "", "   "])(
      "keeps an accessible fallback for %j",
      (closeLabel) => {
        render(
          <Root defaultOpen>
            <Content closeLabel={closeLabel}>
              <Title>Filters</Title>
              <Description>Choose an owner.</Description>
            </Content>
          </Root>,
        );
        expect(screen.getByRole("button", { name: "Close" })).toBeVisible();
      },
    );

    it("only labels the icon and restores focus after dismissal", async () => {
      const ref = createRef<HTMLDivElement>();
      render(
        <Root>
          <Trigger>Ouvrir</Trigger>
          <Content
            ref={ref}
            closeLabel="Fermer"
            lang="fr"
            className="review-panel"
          >
            <Title>Filtres</Title>
            <Description>Choisir une équipe.</Description>
            <Close>Annuler</Close>
          </Content>
        </Root>,
      );
      const trigger = screen.getByRole("button", { name: "Ouvrir" });
      trigger.focus();
      fireEvent.click(trigger);
      const dialog = await screen.findByRole("dialog", { name: "Filtres" });
      expect(ref.current).toBe(dialog);
      expect(dialog).toHaveClass("review-panel");
      expect(dialog).toHaveAttribute("lang", "fr");
      expect(dialog).not.toHaveAttribute("closelabel");
      expect(dialog).toHaveAccessibleDescription("Choisir une équipe.");
      expect(
        within(dialog).getByRole("button", { name: "Annuler" }),
      ).toBeVisible();
      const close = within(dialog).getByRole("button", { name: "Fermer" });
      await expectNoA11yViolations(dialog);
      fireEvent.click(close);
      await waitFor(() => expect(trigger).toHaveFocus());
      expect(dialog).not.toBeInTheDocument();
    });
  },
);
