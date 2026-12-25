export type Post = {
  kind: "story" | "photo" | "book" | "training";
  text: string;
  photos: string[];
  date: string;
  album: string;
  published: boolean;
};

type Slide = { text: string; photo: string };

// Published posts of one kind, one entry per picture, so a post without a photo drops out.
const pictures = (posts: Post[], kind: Post["kind"]) =>
  posts.filter((p) => p.published && p.kind === kind).flatMap((p) => p.photos.map((photo) => ({ photo, text: p.text, album: p.album, date: p.date })));

// Story posts grouped by album (one without an album has no ring to go in): the album with the newest post first, slides oldest first.
export function stories(posts: Post[]): { album: string; slides: Slide[] }[] {
  const albums = new Map<string, Slide[]>();
  const newestFirst = pictures(posts, "story")
    .filter((p) => p.album)
    .sort((a, b) => b.date.localeCompare(a.date));
  for (const { album } of newestFirst) albums.set(album, []);
  for (const { album, text, photo } of [...newestFirst].sort((a, b) => a.date.localeCompare(b.date))) albums.get(album)!.push({ text, photo });
  return [...albums].map(([album, slides]) => ({ album, slides }));
}

// The small copy scripts/add-photo.mjs writes beside every picture.
export const thumb = (photo: string) => photo.replace("/photos/", "/thumbs/");

// Every published picture, stories and prints together, newest first.
export function gallery(posts: Post[]): { photo: string; text: string; album: string }[] {
  return [...pictures(posts, "story"), ...pictures(posts, "photo")].sort((a, b) => b.date.localeCompare(a.date)).map(({ photo, text, album }) => ({ photo, text, album }));
}

export function prints(posts: Post[]): { src: string; text: string }[] {
  return pictures(posts, "photo")
    .sort((a, b) => b.date.localeCompare(a.date))
    .map(({ photo, text }) => ({ src: photo, text }));
}
