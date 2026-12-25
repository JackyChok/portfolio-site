export const journey: {
  heading: string;
  lede: string;
  items: {
    time: string;
    title: string;
    text: string;
    link?: { label: string; href: string };
    medal?: { label: string; year: string };
  }[];
} = {
  heading: "How I got here",
  lede: "From teaching maths in Port Dickson to the founding team of an AI startup.",
  items: [
    {
      time: "2019",
      title: "Maths tutor at Kumon",
      text: "My first job. Explaining fractions to kids taught me to explain anything.",
    },
    {
      time: "2020 to 2024",
      title: "Software Engineering at Monash",
      text: "GPA 3.906, Dean's Honours List three years running, and Best Graduate of Software Engineering.",
    },
    {
      time: "2021 to 2024",
      title: "Four internships",
      text: "Test automation at Funding Societies, data pipelines at Wavelet, full-stack at Accenture, Kafka and Redis at Vocalbeats.",
    },
    {
      time: "2024",
      title: "A paper at ICSE",
      text: "We tested whether AI detectors can tell AI-written code from human code.",
      link: { label: "Read it on arXiv", href: "https://arxiv.org/abs/2401.03676" },
    },
    {
      time: "2024 to 2026",
      title: "Backend engineer at MoneyLion",
      text: "Disbursement and repayment for consumer loans. About 15 production incidents, most as primary responder. Promoted to Backend Engineer II.",
    },
    {
      time: "December 2024",
      title: "Best Engineering Student Award",
      text: "From the Engineers Australia Malaysia Chapter, at its 30th anniversary gala.",
      medal: { label: "Spin the medal", year: "2024" },
    },
    {
      time: "2026 to now",
      title: "Founding engineer at CoffeeSpace",
      text: "Building an AI recruiting platform with the founders, from the product idea to the deploy.",
    },
  ],
};
