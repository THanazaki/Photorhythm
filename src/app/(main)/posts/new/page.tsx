// 新規投稿画面

import type { Metadata } from "next";
import { PostForm } from "./post-form";

export const metadata: Metadata = { title: "新規投稿" };

export default function NewPostPage() {
  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-4 text-xl font-bold">新規投稿</h1>
      <PostForm />
    </div>
  );
}
