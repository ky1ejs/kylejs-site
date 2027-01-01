import type { Meta, StoryObj } from "@storybook/react-vite";
import { ProjectCard } from "../components";

const meta = {
  title: "Components/Project card",
  component: ProjectCard,
  args: {
    title: "Cut",
    description:
      "A social app for remembering and sharing the movies and shows you want to see and the ones you've loved.",
    status: "active",
    repo: "ky1ejs/cut-ios",
    url: "https://cut.watch",
  },
  render: (args) => (
    <div style={{ display: "flex", maxWidth: 280 }}>
      <ProjectCard {...args} />
    </div>
  ),
} satisfies Meta<typeof ProjectCard>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Default: Story = {};
export const RepoOnly: Story = {
  name: "Repo only",
  args: {
    title: "Orca",
    description: "Manage projects and agents in a single UI.",
    status: "experiment",
    url: undefined,
    repo: "ky1ejs/orca",
  },
};
export const JustAdded: Story = {
  name: "Just added, no status yet",
  args: { status: undefined },
};
