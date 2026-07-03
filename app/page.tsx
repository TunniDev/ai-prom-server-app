import { PromptWorkspace } from "@/app/prompt-workspace";
import { getCategories, getPromptById, getPrompts } from "@/lib/prompts-db";

export const runtime = "nodejs";

type HomeProps = {
  searchParams: Promise<{
    q?: string;
    category?: string;
    edit?: string;
  }>;
};

export default async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const search = params.q?.trim() ?? "";
  const selectedCategory = params.category?.trim() ?? "";
  const editId = Number(params.edit);
  const [prompts, categories, editingPrompt] = await Promise.all([
    getPrompts({ search, category: selectedCategory }),
    getCategories(),
    Number.isInteger(editId) ? getPromptById(editId) : null,
  ]);

  return (
    <PromptWorkspace
      prompts={prompts}
      categories={categories}
      editingPrompt={editingPrompt}
      selectedCategory={selectedCategory}
      search={search}
    />
  );
}
