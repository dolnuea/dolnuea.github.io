import { loadEnv } from "vite";
import { mkdir, writeFile } from "node:fs/promises";

const { INSTAGRAM_ACCESS_TOKEN: token } = loadEnv("production", process.cwd(), "INSTAGRAM_");
if (!token) {
  console.warn("Instagram sync skipped. Using cached photos or profile embed.");
  process.exit(0);
}

async function query(path, fields) {
  const url = new URL("https://graph.instagram.com/" + path);
  url.searchParams.set("fields", fields);
  url.searchParams.set("limit", "50");
  const response = await fetch(url, {
    headers: { Authorization: "Bearer " + token },
    signal: AbortSignal.timeout(20000),
  });
  if (!response.ok) throw Error("Instagram request failed (" + response.status + "). Check token and permissions.");
  return response.json();
}

const account = await query("me", "username");
if (account.username !== "dolunaydagci") throw Error("Unexpected Instagram account");
const { data } = await query("me/media", "id,media_type,media_url,permalink,children{media_type,media_url}");
const photos = [];
await mkdir("public/instagram", { recursive: true });
for (const post of data) {
  const photo = (post.children?.data || [post]).find(item => item.media_type === "IMAGE");
  if (!photo || !/^\d+$/.test(post.id) || !post.permalink?.startsWith("https://www.instagram.com/")) continue;
  const image = await fetch(photo.media_url, { signal: AbortSignal.timeout(20000) });
  if (!image.ok || !/^image\/(jpeg|webp|png)/.test(image.headers.get("content-type"))) throw Error("Invalid Instagram image");
  const src = "/instagram/" + post.id + ".jpg";
  await writeFile("public" + src, new Uint8Array(await image.arrayBuffer()));
  photos.push({ src, href: post.permalink });
  if (photos.length === 8) break;
}
await writeFile("public/instagram/photos.json", JSON.stringify(photos));
console.log("Travel photos synced:", photos.length);
