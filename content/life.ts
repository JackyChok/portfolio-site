export const life = {
  heading: "Off the clock",
  lede: "What I do when I'm not at a keyboard.",
  prints: { note: "Pick up a print and move it.", tidy: "Tidy up" },
  // {n} and {i} are filled in by components/Gallery.tsx
  gallery: {
    heading: "Photos",
    lede: "Every photo I've posted here. Pick a stack to see one album.",
    albumsLabel: "Albums",
    all: "All",
    more: "Show all {n}",
    fewer: "Show fewer",
    surprise: "Surprise me",
    dialogLabel: "Photo",
    close: "Close photo",
    previous: "Previous photo",
    next: "Next photo",
    count: "{i} of {n}",
    viewsLabel: "Layout",
    views: { wall: "Wall", grid: "Grid", film: "Film" },
  },
  training: {
    heading: "Training",
    rows: [
      ["Running", "half marathons, 21.1 km"],
      ["Hyrox", "eight runs, eight stations"],
      ["CrossFit", "lifting, gymnastics, conditioning"],
    ],
  },
  // shows only once there is a book post
  reading: { heading: "Reading" },
  learning: {
    heading: "Learning next",
    rows: [
      ["A systems language", "Go or Rust"],
      ["Cloud depth", "an AWS certification"],
      ["Agents", "MCP and LLM orchestration"],
    ],
  },
};
