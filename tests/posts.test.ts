import { expect, test } from "vitest";
import { gallery, prints, stories, thumb, type Post } from "../lib/posts";

const p = (o: Partial<Post>): Post => ({ kind: "story", text: "t", photos: ["/photos/a.jpg"], date: "2026-01-01", album: "Bali", published: true, ...o });

test("stories need a photo and must be published", () => {
  expect(stories([p({ photos: [] }), p({ published: false })])).toEqual([]);
});
test("stories are story posts only", () => {
  expect(stories([p({ kind: "photo" }), p({ kind: "book" })])).toEqual([]);
});
test("a story without an album is left out", () => {
  expect(stories([p({ album: "" })])).toEqual([]);
});
test("stories group by album, newest album first, slides in date order", () => {
  const s = stories([
    p({ album: "Bali", date: "2026-01-02", text: "b2" }),
    p({ album: "Bali", date: "2026-01-01", text: "b1" }),
    p({ album: "New chapter", date: "2026-08-12" }),
  ]);
  expect(s.map((x) => x.album)).toEqual(["New chapter", "Bali"]);
  expect(s[1].slides.map((x) => x.text)).toEqual(["b1", "b2"]);
});
test("prints are photo posts only", () =>
  expect(prints([p({}), p({ kind: "photo", photos: ["/photos/x.jpg"] })])).toEqual([{ src: "/photos/x.jpg", text: "t" }]));
test("prints are published, newest first, one per picture", () =>
  expect(
    prints([
      p({ kind: "photo", date: "2026-01-01", text: "old" }),
      p({ kind: "photo", published: false }),
      p({ kind: "photo", date: "2026-02-01", text: "new", photos: ["/photos/b.jpg", "/photos/c.jpg"] }),
    ]).map((x) => x.src),
  ).toEqual(["/photos/b.jpg", "/photos/c.jpg", "/photos/a.jpg"]));
test("the gallery is every published picture of stories and prints, newest first", () =>
  expect(
    gallery([
      p({ date: "2026-01-01", photos: ["/photos/old.jpg"] }),
      p({ kind: "photo", date: "2026-03-01", album: "", photos: ["/photos/new.jpg"] }),
      p({ kind: "book" }),
      p({ published: false }),
    ]),
  ).toEqual([
    { photo: "/photos/new.jpg", text: "t", album: "" },
    { photo: "/photos/old.jpg", text: "t", album: "Bali" },
  ]));
test("the small copy sits in its own folder under the same name", () => expect(thumb("/photos/a.jpg")).toBe("/thumbs/a.jpg"));
