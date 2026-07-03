"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import {
  createPrompt as insertPrompt,
  deletePrompt as removePrompt,
  updatePrompt as savePrompt,
} from "@/lib/prompts-db";

function readRequiredText(formData: FormData, key: string) {
  const value = formData.get(key);

  if (typeof value !== "string") {
    throw new Error(`${key} is required.`);
  }

  const normalized = value.trim();

  if (!normalized) {
    throw new Error(`${key} is required.`);
  }

  return normalized;
}

function readPromptId(formData: FormData) {
  const rawId = readRequiredText(formData, "id");
  const id = Number(rawId);

  if (!Number.isInteger(id) || id < 1) {
    throw new Error("A valid prompt id is required.");
  }

  return id;
}

export async function createPrompt(formData: FormData) {
  await insertPrompt({
    title: readRequiredText(formData, "title"),
    content: readRequiredText(formData, "content"),
    category: readRequiredText(formData, "category"),
  });

  revalidatePath("/");
  redirect("/");
}

export async function updatePrompt(formData: FormData) {
  await savePrompt({
    id: readPromptId(formData),
    title: readRequiredText(formData, "title"),
    content: readRequiredText(formData, "content"),
    category: readRequiredText(formData, "category"),
  });

  revalidatePath("/");
  redirect("/");
}

export async function deletePrompt(formData: FormData) {
  await removePrompt(readPromptId(formData));

  revalidatePath("/");
  redirect("/");
}
