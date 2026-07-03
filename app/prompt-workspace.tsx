import Link from "next/link";
import { createPrompt, deletePrompt, updatePrompt } from "@/app/actions";
import type { PromptRecord } from "@/lib/prompts-db";

type PromptWorkspaceProps = {
  prompts: PromptRecord[];
  categories: string[];
  editingPrompt: PromptRecord | null;
  selectedCategory: string;
  search: string;
};

const dateFormatter = new Intl.DateTimeFormat("th-TH", {
  dateStyle: "medium",
  timeStyle: "short",
});

export function PromptWorkspace({
  prompts,
  categories,
  editingPrompt,
  selectedCategory,
  search,
}: PromptWorkspaceProps) {
  const totalCategories = new Set(prompts.map((prompt) => prompt.category)).size;

  return (
    <main className="min-h-screen bg-[#f6f5f0] text-[#1f2933]">
      <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:px-8">
        <header className="grid gap-4 border-b border-[#d8d3c5] pb-5 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-[#2f7d6d]">
              AI Prompt Saver
            </p>
            <h1 className="mt-2 text-3xl font-semibold text-[#111827] sm:text-4xl">
              คลัง prompt ส่วนตัว
            </h1>
            <p className="mt-3 max-w-2xl text-base leading-7 text-[#58616f]">
              เก็บ prompt แยกหมวด ค้นหาเร็ว และแก้ไขข้อความที่ใช้บ่อยได้ในหน้าเดียว
            </p>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="border border-[#d8d3c5] bg-white px-4 py-3">
              <p className="text-2xl font-semibold text-[#111827]">{prompts.length}</p>
              <p className="text-xs text-[#697386]">รายการที่แสดง</p>
            </div>
            <div className="border border-[#d8d3c5] bg-white px-4 py-3">
              <p className="text-2xl font-semibold text-[#111827]">{categories.length}</p>
              <p className="text-xs text-[#697386]">หมวดทั้งหมด</p>
            </div>
            <div className="border border-[#d8d3c5] bg-white px-4 py-3">
              <p className="text-2xl font-semibold text-[#111827]">{totalCategories}</p>
              <p className="text-xs text-[#697386]">หมวดในผลลัพธ์</p>
            </div>
          </div>
        </header>

        <section className="grid gap-6 lg:grid-cols-[380px_1fr]">
          <aside className="space-y-4">
            <PromptForm
              key={editingPrompt?.id ?? "new"}
              editingPrompt={editingPrompt}
              search={search}
              selectedCategory={selectedCategory}
            />

            <form action="/" className="border border-[#d8d3c5] bg-white p-4">
              <div className="flex items-center justify-between gap-3">
                <h2 className="text-lg font-semibold text-[#111827]">ค้นหา</h2>
                <Link
                  href="/"
                  className="text-sm font-medium text-[#2f7d6d] hover:text-[#1d5f52]"
                >
                  ล้างตัวกรอง
                </Link>
              </div>

              <label className="mt-4 block text-sm font-medium text-[#344054]">
                คำค้น
                <input
                  name="q"
                  defaultValue={search}
                  placeholder="เช่น sales email, image prompt"
                  className="mt-2 w-full border border-[#c8c2b3] bg-[#fbfaf7] px-3 py-2 text-sm outline-none transition focus:border-[#2f7d6d] focus:bg-white"
                />
              </label>

              <label className="mt-4 block text-sm font-medium text-[#344054]">
                หมวดหมู่
                <select
                  name="category"
                  defaultValue={selectedCategory}
                  className="mt-2 w-full border border-[#c8c2b3] bg-[#fbfaf7] px-3 py-2 text-sm outline-none transition focus:border-[#2f7d6d] focus:bg-white"
                >
                  <option value="">ทุกหมวด</option>
                  {categories.map((category) => (
                    <option key={category} value={category}>
                      {category}
                    </option>
                  ))}
                </select>
              </label>

              <button className="mt-4 w-full bg-[#2f7d6d] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#26685c]">
                ค้นหา prompt
              </button>
            </form>
          </aside>

          <section className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-xl font-semibold text-[#111827]">Prompt ทั้งหมด</h2>
              <p className="text-sm text-[#697386]">
                {prompts.length ? `พบ ${prompts.length} รายการ` : "ยังไม่มีรายการที่ตรงเงื่อนไข"}
              </p>
            </div>

            {prompts.length ? (
              <div className="grid gap-3">
                {prompts.map((prompt) => (
                  <article
                    key={prompt.id}
                    data-prompt-id={prompt.id}
                    className="border border-[#d8d3c5] bg-white p-4 shadow-[0_1px_0_rgba(17,24,39,0.04)]"
                  >
                    <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="border border-[#b7d7ce] bg-[#e5f2ef] px-2 py-1 text-xs font-semibold text-[#1d5f52]">
                            {prompt.category}
                          </span>
                          <span className="text-xs text-[#697386]">
                            แก้ไขล่าสุด {dateFormatter.format(new Date(`${prompt.updatedAt}Z`))}
                          </span>
                        </div>
                        <h3 className="mt-3 text-lg font-semibold text-[#111827]">
                          {prompt.title}
                        </h3>
                      </div>

                      <div className="flex shrink-0 gap-2">
                        <Link
                          href={getEditHref(prompt.id, search, selectedCategory)}
                          aria-label={`แก้ไข ${prompt.title}`}
                          className="border border-[#c8c2b3] px-3 py-2 text-sm font-semibold text-[#344054] transition hover:border-[#2f7d6d] hover:text-[#1d5f52]"
                        >
                          แก้ไข
                        </Link>
                        <form action={deletePrompt}>
                          <input type="hidden" name="id" value={prompt.id} />
                          <button
                            aria-label={`ลบ ${prompt.title}`}
                            className="border border-[#f1b8a9] px-3 py-2 text-sm font-semibold text-[#a6402d] transition hover:bg-[#fff0ec]"
                          >
                            ลบ
                          </button>
                        </form>
                      </div>
                    </div>

                    <pre className="mt-4 max-h-80 overflow-auto whitespace-pre-wrap border border-[#ebe6da] bg-[#fbfaf7] p-3 font-mono text-sm leading-6 text-[#24303f]">
                      {prompt.content}
                    </pre>
                  </article>
                ))}
              </div>
            ) : (
              <div className="border border-dashed border-[#c8c2b3] bg-white px-6 py-14 text-center">
                <h3 className="text-lg font-semibold text-[#111827]">ยังไม่มี prompt</h3>
                <p className="mt-2 text-sm text-[#697386]">
                  เพิ่ม prompt แรกจากฟอร์มด้านซ้าย แล้วรายการจะมาแสดงตรงนี้
                </p>
              </div>
            )}
          </section>
        </section>
      </div>
    </main>
  );
}

function PromptForm({
  editingPrompt,
  search,
  selectedCategory,
}: {
  editingPrompt: PromptRecord | null;
  search: string;
  selectedCategory: string;
}) {
  const isEditing = Boolean(editingPrompt);

  return (
    <form
      action={isEditing ? updatePrompt : createPrompt}
      className="border border-[#d8d3c5] bg-white p-4"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#111827]">
            {isEditing ? "แก้ไข prompt" : "เพิ่ม prompt"}
          </h2>
          <p className="mt-1 text-sm text-[#697386]">
            {isEditing ? "บันทึกเวอร์ชันที่ปรับแล้ว" : "บันทึก prompt ที่ใช้ซ้ำบ่อย"}
          </p>
        </div>
        {isEditing ? (
          <Link
            href={getFilterHref(search, selectedCategory)}
            className="text-sm font-medium text-[#a6402d] hover:text-[#7f2f20]"
          >
            ยกเลิก
          </Link>
        ) : null}
      </div>

      {editingPrompt ? <input type="hidden" name="id" value={editingPrompt.id} /> : null}

      <label className="mt-4 block text-sm font-medium text-[#344054]">
        ชื่อ prompt
        <input
          name="title"
          required
          defaultValue={editingPrompt?.title}
          placeholder="เช่น วิเคราะห์ลูกค้า B2B"
          className="mt-2 w-full border border-[#c8c2b3] bg-[#fbfaf7] px-3 py-2 text-sm outline-none transition focus:border-[#2f7d6d] focus:bg-white"
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-[#344054]">
        หมวดหมู่
        <input
          name="category"
          required
          defaultValue={editingPrompt?.category}
          placeholder="เช่น Marketing, Coding, Image"
          className="mt-2 w-full border border-[#c8c2b3] bg-[#fbfaf7] px-3 py-2 text-sm outline-none transition focus:border-[#2f7d6d] focus:bg-white"
        />
      </label>

      <label className="mt-4 block text-sm font-medium text-[#344054]">
        เนื้อหา prompt
        <textarea
          name="content"
          required
          defaultValue={editingPrompt?.content}
          rows={9}
          placeholder="วาง prompt เต็ม ๆ ที่นี่"
          className="mt-2 w-full resize-y border border-[#c8c2b3] bg-[#fbfaf7] px-3 py-2 font-mono text-sm leading-6 outline-none transition focus:border-[#2f7d6d] focus:bg-white"
        />
      </label>

      <button className="mt-4 w-full bg-[#111827] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#24303f]">
        {isEditing ? "บันทึกการแก้ไข" : "เพิ่ม prompt"}
      </button>
    </form>
  );
}

function getFilterHref(search: string, selectedCategory: string) {
  const params = new URLSearchParams();

  if (search) {
    params.set("q", search);
  }

  if (selectedCategory) {
    params.set("category", selectedCategory);
  }

  const query = params.toString();
  return query ? `/?${query}` : "/";
}

function getEditHref(id: number, search: string, selectedCategory: string) {
  const params = new URLSearchParams();

  if (search) {
    params.set("q", search);
  }

  if (selectedCategory) {
    params.set("category", selectedCategory);
  }

  params.set("edit", String(id));

  return `/?${params.toString()}`;
}
