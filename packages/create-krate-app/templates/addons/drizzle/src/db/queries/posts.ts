import { desc } from "drizzle-orm";
import { db } from "../index";
import { posts } from "../schema";

export function listPosts() {
  return db.select().from(posts).orderBy(desc(posts.id)).limit(50);
}

export async function createPost(title: string) {
  const [post] = await db.insert(posts).values({ title }).returning();
  return post;
}
