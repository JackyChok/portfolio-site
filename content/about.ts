export const about: {
  heading: string;
  text: string[];
  photo: null | { src: string; width: number; height: number; alt: string };
} = {
  heading: "About me",
  text: [
    "I'm Jacky. I come from Port Dickson and build software in Kuala Lumpur.",
    "I like work where a mistake costs someone something real: a loan that has to pay out, or an email a candidate will read. So I build things that fail safely, and I keep a person in the loop wherever the AI can be wrong.",
    "My first job was teaching maths to kids. It taught me to explain things simply, and I still work that way.",
    "Away from the keyboard I run half marathons, train for Hyrox and CrossFit, take a lot of photos, and I'm trying to read more.",
  ],
  // null hides the picture. To change it: node scripts/add-photo.mjs <input> me, then update the size the script wrote.
  photo: { src: "photos/me.jpg", width: 1600, height: 1061, alt: "Jacky at a table outdoors with a laptop, smiling and making a peace sign" },
};
