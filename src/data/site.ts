import type { ImageMetadata } from "astro";
import allsimLogo from "../assets/logos/allsim.webp";
import buzziLogo from "../assets/logos/buzzi.webp";
import ecmaLogo from "../assets/logos/ecma.webp";
import ifragmentLogo from "../assets/logos/ifragment.webp";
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
import splitpayDesktop from "../assets/work/splitpay-desktop.webp";
import splitpayPhone from "../assets/work/splitpay-phone.webp";
import starpayDesktop from "../assets/work/starpay-desktop.webp";
import starpayPhone from "../assets/work/starpay-phone.webp";
import telecorpDesktop from "../assets/work/telecorp-desktop.webp";
import telecorpPhone from "../assets/work/telecorp-phone.webp";
import stats from "./stats.json";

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
  /** Names of projects from `projects` built there. */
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

/** A figure read from a product's production database by `pnpm stats`. */
export interface Figure {
  value: number;
  what: string;
}

const live = stats.products as Record<string, Figure[]>;

/** The live figures of a product, if `pnpm stats` reads it. */
export function figures(name: string): Figure[] | undefined {
  return live[name];
}

function figure(name: string, what: string) {
  const found = live[name]?.find((f) => f.what === what);
  if (!found) throw new Error(`No figure "${what}" for ${name} in stats.json`);
  return found.value;
}

/** The day the live figures were read, as "21 Dec 2026", Tashkent time. */
export const readOn = new Date(stats.readAt).toLocaleDateString("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "Asia/Tashkent",
});

/** 43,038 as "43K+", for a figure in passing; under a thousand as it is. */
export function roughly(n: number) {
  return n < 1000 ? n.toLocaleString("en-US") : `${Math.floor(n / 1000)}K+`;
}

const starpayOrders = figure("StarPay", "orders delivered");

/** Across the products: every order and payment they carried, and everyone who signed up. */
export const reach = {
  orders:
    starpayOrders +
    figure("AllSim", "orders delivered") +
    figure("iFragment", "orders delivered") +
    figure("SplitPay", "payments split"),
  users:
    figure("StarPay", "users in the bot") +
    figure("AllSim", "users in the bot") +
    figure("SplitPay", "paying customers"),
};

export const profile = {
  name: "Diyorbek Rustamjonov",
  now: "Product engineer in Tashkent",
  short: "I build products from zero to paying customers",
  career: "Seven years in software. At Payme since 2022, with my own products at Buzzi alongside.",
  title: "Diyorbek Rustamjonov - product engineer, building from zero",
  description:
    "Product engineer in Tashkent. I build products end to end, from the idea and the data model to the Mini App, the payments and the servers: StarPay, AllSim, iFragment, SplitPay, TeleCorp. At Payme since 2022.",
  line: "I build products from zero to paying customers: the backend, Telegram bots and Mini Apps, payments, and the servers they run on.",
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
    role: "My own product studio, with a small team",
    text: "Where my own products live. I lead a small team of developers and build alongside them: StarPay, AllSim, iFragment and SplitPay, from zero to the APIs, Telegram bots, Mini Apps, admin panels and the servers they run on.",
    work: ["StarPay", "AllSim", "iFragment", "SplitPay"],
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
    text: "Telegram Stars, Premium and gifts for Uzbek so'm. A buyer picks a product and a recipient, pays with Click, Payme or a saved card, and StarPay delivers it. I designed and built it from zero, and a second brand, YulduzPay, grew out of the same code.",
    // Read from the production database on 20 December 2026: completed orders, test orders left out.
    facts: [
      ["Role", "Designed and built end to end, from zero"],
      ["Live since", "June 2026"],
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
      ["Role", "Designed and built end to end, from zero"],
      ["Since", "2026"],
      ["Built with", "NestJS, Prisma, PostgreSQL, BullMQ, Next.js"],
    ],
    links: [{ label: "ifragment.com", url: "https://ifragment.com/en" }],
    host: "ifragment.com",
    desktop: ifragmentDesktop,
    phone: ifragmentPhone,
  },
];

export const community: Project = {
  name: "Ecma Uzbekistan",
  logo: ecmaLogo,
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
    "I build products, not only their backend. I take an idea all the way to the first paying customer, and I work on every part of the path myself.",
    `StarPay started that way in 2026 and has delivered more than ${(Math.floor(starpayOrders / 1000) * 1000).toLocaleString("en-US")} orders since. AllSim, iFragment, SplitPay and TeleCorp were built the same way, from an empty repository.`,
    "At Payme I learned the other half: money that must never be charged twice, and a system that has to stay up for millions of people every day.",
  ],
  /** The path a product takes, every step of it mine. */
  path: [
    ["Product", "the idea, the flows and the data model"],
    ["Backend", "APIs, queues and PostgreSQL"],
    ["Telegram", "bots and Mini Apps"],
    ["Payments", "Click, Payme, Uzum and saved cards"],
    ["Servers", "Docker, CI/CD, deploys and monitoring"],
  ],
  label: {
    title: "Made of",
    parts: [
      ["5", "products built from zero"],
      [roughly(starpayOrders), "StarPay orders delivered"],
      ["4", "years of payments at Payme"],
    ],
    care: [
      "TypeScript, Go, NestJS, PostgreSQL, Redis",
      "SvelteKit, Next.js, grammY, Telegram Mini Apps",
      "Docker, Kubernetes, Kafka, Linux",
    ],
    origin: "Made in Uzbekistan",
  },
};

export const contacts: { name: string; handle: string; url: string }[] = [
  { name: "Telegram", handle: "@Rustamjonov_Diyorbek", url: "https://t.me/Rustamjonov_Diyorbek" },
  { name: "Gmail", handle: "drustamjonov0919@gmail.com", url: "mailto:drustamjonov0919@gmail.com" },
  { name: "GitHub", handle: "diyorbekrustamjonov", url: "https://github.com/diyorbekrustamjonov" },
  {
    name: "LinkedIn",
    handle: "Diyorbek Rustamjonov",
    url: "https://www.linkedin.com/in/diyorbek-rustamjonov-9105b5219/",
  },
];
