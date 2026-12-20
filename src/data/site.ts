import type { ImageMetadata } from "astro";
import allsimLogo from "../assets/logos/allsim.webp";
import buzziLogo from "../assets/logos/buzzi.webp";
import globalPayLogo from "../assets/logos/global-pay.webp";
import globalSolutionsLogo from "../assets/logos/global-solutions.webp";
import ifragmentLogo from "../assets/logos/ifragment.webp";
import myuzbekistanLogo from "../assets/logos/myuzbekistan.webp";
import paymeLogo from "../assets/logos/payme.webp";
import splitpayLogo from "../assets/logos/splitpay.webp";
import starpayLogo from "../assets/logos/starpay.webp";
import telecorpLogo from "../assets/logos/telecorp.webp";
import allsimDesktop from "../assets/work/allsim-desktop.webp";
import allsimPhone from "../assets/work/allsim-phone.webp";
import ecmaDesktop from "../assets/work/ecma-desktop.webp";
import ecmaPhone from "../assets/work/ecma-phone.webp";
import ifragmentDesktop from "../assets/work/ifragment-desktop.webp";
import ifragmentPhone from "../assets/work/ifragment-phone.webp";
import myuzbekistanDesktop from "../assets/work/myuzbekistan-desktop.webp";
import myuzbekistanPhone from "../assets/work/myuzbekistan-phone.webp";
import splitpayDesktop from "../assets/work/splitpay-desktop.webp";
import splitpayPhone from "../assets/work/splitpay-phone.webp";
import starpayDesktop from "../assets/work/starpay-desktop.webp";
import starpayPhone from "../assets/work/starpay-phone.webp";
import telecorpDesktop from "../assets/work/telecorp-desktop.webp";
import telecorpPhone from "../assets/work/telecorp-phone.webp";

export interface Link {
  label: string;
  url: string;
}

export interface Job {
  /** Year and month, as "2022-09". */
  from: string;
  /** Left out while the job goes on. */
  to?: string;
  company: string;
  role: string;
  text: string;
  /** Names from `projects` (a case on this page) or from `earlier` with a link, built there. */
  work?: string[];
  logo?: ImageMetadata;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function month(at: string) {
  const [year, m] = at.split("-").map(Number);
  return { year, m, label: `${MONTHS[m - 1]} ${year}` };
}

/** "Mar to Aug 2022", "Apr 2019 to Mar 2021", "Since Sep 2022". */
export function period(job: Job) {
  const from = month(job.from);
  if (!job.to) return `Since ${from.label}`;
  const to = month(job.to);
  return from.year === to.year ? `${MONTHS[from.m - 1]} to ${to.label}` : `${from.label} to ${to.label}`;
}

/** How long a finished job lasted, both months counted: "6 mos", "2 yrs". */
export function span(job: Job) {
  if (!job.to) return undefined;
  const from = month(job.from);
  const to = month(job.to);
  const total = (to.year - from.year) * 12 + to.m - from.m + 1;
  const years = Math.floor(total / 12);
  const months = total % 12;
  return [years && `${years} ${years === 1 ? "yr" : "yrs"}`, months && `${months} ${months === 1 ? "mo" : "mos"}`]
    .filter(Boolean)
    .join(" ");
}

/** The id of a project's case on the page. */
export function anchor(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-");
}

export interface Project {
  name: string;
  kind: string;
  text: string;
  facts: [string, string][];
  links: Link[];
  /** Address shown in the browser frame. */
  host: string;
  desktop: ImageMetadata;
  phone: ImageMetadata;
  logo?: ImageMetadata;
}

export interface Entry {
  name: string;
  text: string;
  when: string;
  url?: string;
  logo?: ImageMetadata;
}

export const profile = {
  name: "Diyorbek Rustamjonov",
  now: "At Payme since 2022",
  short: "Backend and DevOps engineer in Tashkent",
  career: "Seven years, five teams. At Payme since 2022, with Buzzi and Global Solutions alongside.",
  title: "Diyorbek Rustamjonov - Backend and DevOps engineer",
  description:
    "Backend and DevOps engineer in Tashkent. At Payme since 2022. Builds payment systems, Telegram products and the servers they run on: StarPay, AllSim, My Uzbekistan, SplitPay, TeleCorp.",
  line: "Backend and DevOps engineer in Tashkent. I build payment systems, Telegram products and the servers they run on.",
};

export const jobs: Job[] = [
  {
    from: "2022-09",
    company: "Payme",
    logo: paymeLogo,
    role: "Software Engineer",
    text: "Backend of the Payme payment system: new features, integrations with other systems, and the services behind its ticket platform. Set up CI/CD for five projects and made the test suite 30% faster.",
  },
  {
    from: "2026-03",
    company: "Buzzi",
    logo: buzziLogo,
    role: "Backend and DevOps Engineer",
    text: "StarPay, AllSim, iFragment and SplitPay: the APIs, Telegram bots, Mini Apps and admin panels, and the servers and deploys behind them.",
    work: ["StarPay", "AllSim", "iFragment", "SplitPay"],
  },
  {
    from: "2025-05",
    company: "Global Solutions",
    logo: globalSolutionsLogo,
    role: "Backend and DevOps Engineer",
    text: "My Uzbekistan, where people buy museum tickets, and merchant onboarding for Global Pay. Before that, the backend of Panorama Airways.",
    work: ["My Uzbekistan", "Global Pay"],
  },
  {
    from: "2022-03",
    to: "2022-08",
    company: "Thesmart",
    role: "Software Engineer",
    text: "Built and supported projects in TypeScript with NestJS and Express, on PostgreSQL and MongoDB.",
  },
  {
    from: "2019-04",
    to: "2021-03",
    company: "Diromm",
    role: "Full Stack Developer",
    text: "First job, in Andijan: Node.js services that fed both a mobile and a web app, and Vue on the front.",
  },
];

export const projects: Project[] = [
  {
    name: "StarPay",
    logo: starpayLogo,
    kind: "Telegram Mini App, bot and API",
    text: "Telegram Stars, Premium and gifts for Uzbek so'm. A buyer picks a product and a recipient, pays with Click, Payme or a saved card, and StarPay delivers it. A second brand, YulduzPay, grew out of the same code.",
    facts: [
      ["Role", "Backend, Mini App and infrastructure"],
      ["Since", "2026"],
      ["Built with", "NestJS, Prisma, PostgreSQL, Redis, grammY, SvelteKit"],
    ],
    links: [
      { label: "starpay.uz", url: "https://starpay.uz" },
      { label: "yulduzpay.uz", url: "https://yulduzpay.uz" },
    ],
    host: "starpay.uz",
    desktop: starpayDesktop,
    phone: starpayPhone,
  },
  {
    name: "My Uzbekistan",
    logo: myuzbekistanLogo,
    kind: "Museums and tickets",
    text: "Museums and monuments of Uzbekistan in one place: tickets online, opening hours, prices and the stories behind them. I have worked on it since the first backend and on the rebuilt version that replaced it.",
    facts: [
      ["Role", "Backend and DevOps at Global Solutions"],
      ["Since", "2025"],
      ["Built with", "NestJS, Prisma, PostgreSQL, Next.js, Kubernetes"],
    ],
    links: [{ label: "myuzbekistan.uz", url: "https://myuzbekistan.uz/en" }],
    host: "myuzbekistan.uz",
    desktop: myuzbekistanDesktop,
    phone: myuzbekistanPhone,
  },
  {
    name: "AllSim",
    logo: allsimLogo,
    kind: "Travel eSIM and Telegram numbers",
    text: "Mobile data for 180+ countries and virtual numbers for Telegram, paid in so'm with Payme, Click or Uzum. The QR code arrives right after the payment, in the bot, the Mini App or on the site.",
    facts: [
      ["Role", "Backend, Mini App and infrastructure"],
      ["Since", "2026"],
      ["Built with", "NestJS, Prisma, PostgreSQL, grammY, SvelteKit, Next.js"],
    ],
    links: [{ label: "allsim.uz", url: "https://allsim.uz/en" }],
    host: "allsim.uz",
    desktop: allsimDesktop,
    phone: allsimPhone,
  },
  {
    name: "TeleCorp",
    logo: telecorpLogo,
    kind: "AI assistant for work chats",
    text: "Watches a company's Telegram groups and notices partner questions nobody has answered. First it reminds the person responsible, then it tells their manager.",
    facts: [
      ["Role", "Designed and built end to end"],
      ["Since", "2026"],
      ["Built with", "NestJS, Fastify, Prisma, PostgreSQL, MTProto, Next.js"],
    ],
    links: [{ label: "v2.telecorp.uz", url: "https://v2.telecorp.uz/ru" }],
    host: "v2.telecorp.uz",
    desktop: telecorpDesktop,
    phone: telecorpPhone,
  },
  {
    name: "SplitPay",
    logo: splitpayLogo,
    kind: "Split payments API",
    text: "One charge on the customer's card, split between self-employed people and sole traders. SplitPay keeps the fee and issues the fiscal receipt. One API for platforms and marketplaces, with docs and an SDK.",
    facts: [
      ["Role", "Designed and built end to end"],
      ["Since", "2026"],
      ["Built with", "NestJS, Prisma, PostgreSQL, BullMQ, Next.js"],
    ],
    links: [{ label: "splitpay.buzzi.uz", url: "https://splitpay.buzzi.uz/ru" }],
    host: "splitpay.buzzi.uz",
    desktop: splitpayDesktop,
    phone: splitpayPhone,
  },
  {
    name: "iFragment",
    logo: ifragmentLogo,
    kind: "Telegram Stars and Premium, web shop and Partner API",
    text: "Stars and Premium for any Telegram account, paid in so'm or crypto and delivered automatically. Other shops sell through the same Partner API.",
    facts: [
      ["Role", "Backend, web shop and infrastructure"],
      ["Since", "2026"],
      ["Built with", "NestJS, Prisma, PostgreSQL, BullMQ, Next.js"],
    ],
    links: [{ label: "ifragment.com", url: "https://ifragment.com/en" }],
    host: "ifragment.com",
    desktop: ifragmentDesktop,
    phone: ifragmentPhone,
  },
];

export const earlier: Entry[] = [
  {
    name: "Global Pay",
    logo: globalPayLogo,
    text: "Merchant onboarding for the payment service: multi-step registration for companies that connect to it, with an admin panel to review them.",
    when: "Global Solutions, since 2025",
    url: "https://globalpay.uz/en",
  },
  {
    name: "ESHON D&L",
    text: "Website of a studio that dubs and distributes short drama in Central Asia.",
    when: "2026",
    url: "https://eshon.uz",
  },
  {
    name: "Panorama Airways",
    text: "Booking backend for the airline's website.",
    when: "Global Solutions, 2025",
  },
  {
    name: "SnaplyBot",
    text: "Telegram bot that downloads video from YouTube, Instagram, TikTok and more.",
    when: "2025",
  },
  {
    name: "NovaPool",
    text: "Cluster and worker thread pools for Node.js, written from scratch.",
    when: "Open source, 2023",
    url: "https://github.com/diyorbekrustamjonov/novapool",
  },
  {
    name: "NestJS starter kit",
    text: "Starting point for an API: MongoDB, Redis, JWT, MinIO, Swagger, Docker.",
    when: "Open source, 2023",
    url: "https://github.com/diyorbekrustamjonov/nestjs-starter-kit",
  },
  {
    name: "NamozReminderBot",
    text: "Telegram bot that reminds people of daily prayer times.",
    when: "2023",
  },
];

export const community: Project = {
  name: "Ecma Uzbekistan",
  kind: "JavaScript and TypeScript community",
  text: "A home for the JavaScript communities of Uzbekistan. I wrote most of its website, in three languages and open source. I am also a member of FLOSS Uzbekistan.",
  facts: [
    ["Role", "Main author of the website"],
    ["Since", "2025"],
  ],
  links: [
    { label: "ecma.uz", url: "https://ecma.uz" },
    { label: "Source on GitHub", url: "https://github.com/ecma-uz/website" },
    { label: "floss.uz", url: "https://floss.uz" },
  ],
  host: "ecma.uz",
  desktop: ecmaDesktop,
  phone: ecmaPhone,
};

export const about = {
  text: [
    "I work on the part of a product people only notice when it breaks: payments that must not be charged twice, orders that must arrive, servers that must stay up.",
    "Most of it is TypeScript with NestJS and PostgreSQL, and Go where it fits. I usually own the whole path, from the data model to the deploy.",
  ],
  label: {
    title: "Made of",
    parts: [
      ["4 yrs", "of payments at Payme"],
      ["3,188", "GitHub contributions in the last 12 months"],
      ["3", "languages: Uzbek, Russian, English"],
    ],
    care: ["TypeScript, Go, NestJS, PostgreSQL, MongoDB", "Redis, Kafka, Docker, Kubernetes, Linux"],
    origin: "Made in Uzbekistan",
  },
};

export const contacts: { name: string; handle: string; url: string }[] = [
  { name: "Telegram", handle: "@Rustamjonov_Diyorbek", url: "https://t.me/Rustamjonov_Diyorbek" },
  { name: "Email", handle: "drustamjonov0919@gmail.com", url: "mailto:drustamjonov0919@gmail.com" },
  { name: "GitHub", handle: "diyorbekrustamjonov", url: "https://github.com/diyorbekrustamjonov" },
  {
    name: "LinkedIn",
    handle: "Diyorbek Rustamjonov",
    url: "https://www.linkedin.com/in/diyorbek-rustamjonov-9105b5219/",
  },
];
