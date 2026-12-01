import type { Meta, StoryObj } from "@storybook/react-vite";
import { expect, userEvent, within } from "storybook/test";
import { NativeSelect } from "../../src/index.js";

const meta = {
  id: "components-native-select",
  title: "Components/Forms/NativeSelect",
  component: NativeSelect,
  tags: ["theme", "responsive"],
  parameters: {
    docs: {
      description: {
        component:
          "Native project filters and form selection. [Usage and accessibility](https://pycolors.io/docs/ui/native-select).",
      },
    },
    controls: { include: [] },
  },
} satisfies Meta<typeof NativeSelect>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {
  render: () => (
    <label className="grid w-full max-w-sm gap-2 text-sm font-medium">
      Project status
      <NativeSelect defaultValue="all" name="status">
        <option value="all">All statuses</option>
        <optgroup label="Status">
          <option value="active">Active</option>
          <option value="paused">Paused</option>
        </optgroup>
      </NativeSelect>
    </label>
  ),
  play: async ({ canvasElement, globals, step }) => {
    if (globals.runStoryInteractions !== true) return;
    await step("Select a project status", async () => {
      const field = within(canvasElement).getByRole("combobox", {
        name: "Project status",
      });
      await userEvent.selectOptions(field, "paused");
      await expect(field).toHaveValue("paused");
    });
  },
};

export const Multiple: Story = {
  render: () => (
    <label className="grid w-full max-w-sm gap-2 text-sm font-medium">
      Project owners
      <NativeSelect
        multiple
        size={3}
        defaultValue={["ada", "sam"]}
        name="owners"
      >
        <option value="ada">Ada</option>
        <option value="noa">Noa</option>
        <option value="sam">Sam</option>
      </NativeSelect>
    </label>
  ),
};
