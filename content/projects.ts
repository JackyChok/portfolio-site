type Link = { label: string; href: string };
type Shot = {
  src: string;
  width: number;
  height: number;
  alt: string;
  title: string;
  caption: string;
  link: Link;
  closeLabel?: string;
};
type Row = { name: string; href: string; note: string; lang?: string; demo?: Link; dice?: true };

const gh = "https://github.com/JackyChok";
const calculator = "https://jacky-calculator-app.netlify.app/";
const stopwatch = "https://jacky-stopwatch-app.netlify.app/";

export const projects: {
  heading: string;
  lede: string;
  matcher: { meta: string; title: string; text: string; link: Link; flowLabel: string; flow: string[]; shot: Shot };
  duo: { meta: string; title: string; text: string; link: Link }[];
  detector: { meta: string; title: string; text: string; axis: string[]; rowLabel: string; rangeLabel: string; dotLabel: string };
  shots: Shot[];
  learning: { heading: string; rows: Row[] };
  started: { heading: string; rows: Row[] };
  diceLabel: string;
  languages: { heading: string; barLabel: string; items: { label: string; share: number }[]; note: string };
} = {
  heading: "Projects",
  lede: "What I build on my own time. Everything here is public on GitHub.",
  matcher: {
    meta: "2026, Python",
    title: "candidate-job-matcher",
    text: 'Give it a candidate\'s profile and it returns the three jobs that fit best, with reasons and concerns. Tell it what you think in plain words, like "remote only", and it tries again.',
    link: { label: "See the code", href: `${gh}/candidate-job-matcher` },
    flowLabel: "How it works",
    flow: [
      "An LLM turns the profile into preferences",
      "BM25 search pulls the likely jobs",
      "Hard filters drop the ones that cannot work",
      "An LLM re-ranks what is left",
      "You get the top three",
      "Your feedback updates the preferences, and it runs again",
    ],
    shot: {
      src: "shots/matcher.jpg",
      width: 1280,
      height: 800,
      alt: "Screenshot of the job matcher after a run: a made-up backend engineer's profile on the left, the top jobs with scores and reasons in the middle, and the preferences it worked out on the right",
      title: "A real run",
      caption: "A made-up profile goes in. Three jobs come back, each with a score and reasons.",
      link: { label: "See the code", href: `${gh}/candidate-job-matcher` },
      closeLabel: "Close",
    },
  },
  duo: [
    {
      meta: "2023 to 2024, Python and notebooks",
      title: "AI_Code_Detection_Education",
      text: "The code and data behind my ICSE paper. We asked ChatGPT for code in 13 different ways, then checked whether five AI detectors could tell.",
      link: { label: "See the code", href: `${gh}/AI_Code_Detection_Education` },
    },
    {
      meta: "2023, Java",
      title: "user-management-system",
      text: "A user service split in two: a provider and a consumer that talk over Dubbo, with Spring Boot, MyBatis and MySQL behind them. Push and trace services are sketched in for later.",
      link: { label: "See the code", href: `${gh}/user-management-system` },
    },
  ],
  detector: {
    meta: "From the research repo, worked out again from its own result files",
    title: "Could five AI detectors tell?",
    text: "Mostly no. Each dot is one of the 13 ways we asked ChatGPT for code, and where it sits is how often the detector got human and AI code right. Half right is a coin flip.",
    axis: ["0%", "50%, a coin flip", "100%"],
    rowLabel: "{name}: {lo} to {hi} percent right across 13 variants",
    rangeLabel: "{lo}% to {hi}%",
    dotLabel: "Variant {n}: {v}% right",
  },
  shots: [
    {
      src: "shots/calculator.jpg",
      width: 1200,
      height: 750,
      alt: "Screenshot of the calculator app showing 96, the answer to 12 times 8",
      title: "calculator-app",
      caption: "A real screenshot, right after 12 x 8",
      link: { label: "Try it live", href: calculator },
    },
    {
      src: "shots/stopwatch.jpg",
      width: 1200,
      height: 750,
      alt: "Screenshot of the stopwatch app with one timer running, two laps recorded, and a second timer waiting",
      title: "stopwatch-app",
      caption: "A real screenshot: two timers, two laps in",
      link: { label: "Try it live", href: stopwatch },
    },
  ],
  learning: {
    heading: "Learning in public",
    rows: [
      { name: "kafka-beginners-course", href: `${gh}/kafka-beginners-course`, note: "Wikimedia events into OpenSearch, through Kafka", lang: "Java" },
      { name: "jedis", href: `${gh}/jedis`, note: "Redis data types from Java", lang: "Java" },
      { name: "dubbo-spring-boot", href: `${gh}/dubbo-spring-boot`, note: "A provider and a consumer over Dubbo", lang: "Java" },
      { name: "code-learning", href: `${gh}/code-learning`, note: "LeetCode solutions", lang: "Python" },
    ],
  },
  started: {
    heading: "Where I started, 2023",
    rows: [
      { name: "calculator-app", href: `${gh}/calculator-app`, note: "A calculator in React", demo: { label: "Try it", href: calculator } },
      { name: "stopwatch-app", href: `${gh}/stopwatch-app`, note: "Several stopwatches at once, in React", demo: { label: "Try it", href: stopwatch } },
      { name: "expense-app", href: `${gh}/expense-app`, note: "Daily expenses shown as a chart", lang: "React" },
      { name: "goal-app", href: `${gh}/goal-app`, note: "A list of course goals", lang: "React" },
      { name: "rolldice-app", href: `${gh}/rolldice-app`, note: "A dice roller in Flutter. Roll one here.", dice: true },
      { name: "Delivery-Driver", href: `${gh}/Delivery-Driver`, note: "A 2D driving game in Unity", lang: "C#" },
    ],
  },
  diceLabel: "Roll the dice. It shows {n}.",
  languages: {
    heading: "What my public code is written in",
    barLabel: "Python 53 percent, Java 11 percent, Jupyter notebooks 10 percent, JavaScript 8 percent, and the rest is everything else.",
    items: [
      { label: "Python 53%", share: 52.8 },
      { label: "Java 11%", share: 10.7 },
      { label: "Jupyter notebooks 10%", share: 9.6 },
      { label: "JavaScript 8%", share: 7.6 },
      { label: "Everything else", share: 19.3 },
    ],
    note: "Real numbers, counted by file size across 13 public repos, not counting this site. Most of the Python is LeetCode practice.",
  },
};
