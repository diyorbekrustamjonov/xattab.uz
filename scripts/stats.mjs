// Reads the live figures of my products from their production databases and writes them to
// src/data/stats.json, with the moment they were read. Run it with `pnpm stats`, then build.
//
// Every query runs inside a READ ONLY transaction that is rolled back, through `docker exec` on
// the server over ssh (the `buzzi-ge-dc-1` alias from ~/.ssh/config). No password leaves the
// server and nothing in the databases changes.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";

const HOST = "buzzi-ge-dc-1";

/** Each product: its database container on the server, and the counts shown on the page. */
const products = {
  StarPay: {
    db: ["nbpgf6qa32nn0u6ugwm2rqqw", "postgres", "postgres"],
    // Completed, not a test, not archived: the same orders the admin panel counts.
    sql: `
      WITH done AS (SELECT * FROM orders WHERE status = 'COMPLETED' AND "isTestOrder" = false AND "archivedAt" IS NULL)
      SELECT (SELECT count(*) FROM done), (SELECT count(DISTINCT "userId") FROM done), (SELECT count(*) FROM users)`,
    numbers: ["orders delivered", "paying customers", "users in the bot"],
  },
  AllSim: {
    db: ["sq2ivsafuf4co1stnxjandka", "allsim", "allsim"],
    sql: `
      WITH done AS (SELECT * FROM allsim.orders WHERE status = 'DELIVERED' AND is_test = false)
      SELECT (SELECT count(*) FROM done), (SELECT count(DISTINCT buyer_id) FROM done), (SELECT count(*) FROM allsim.buyers)`,
    numbers: ["orders delivered", "paying customers", "users in the bot"],
  },
  SplitPay: {
    db: ["hhm73y0bzotmdbbldrhnflyt", "splitpay", "splitpay"],
    sql: `
      WITH done AS (SELECT * FROM charges WHERE status = 'SUCCEEDED')
      SELECT (SELECT count(*) FROM done), (SELECT count(DISTINCT customer_id) FROM done), (SELECT count(DISTINCT merchant_id) FROM done)`,
    numbers: ["payments split", "paying customers", "platforms connected"],
  },
  iFragment: {
    db: ["mwuuytcms7vkvunlisb43hjh", "ifragment", "ifragment"],
    sql: `
      WITH done AS (SELECT * FROM orders WHERE status = 'SUCCEEDED')
      SELECT (SELECT count(*) FROM done), (SELECT coalesce(sum(quantity), 0) FROM done WHERE product = 'STARS'), (SELECT count(DISTINCT tenant_id) FROM done)`,
    numbers: ["orders delivered", "Stars delivered", "partner shops"],
  },
};

/** Runs one query read only and returns the numbers of its single row. */
function read([container, user, database], sql) {
  const out = execFileSync(
    "ssh",
    [
      "-o",
      "BatchMode=yes",
      HOST,
      `docker exec -i ${container} psql -X -q -v ON_ERROR_STOP=1 -U ${user} -d ${database} -At -F ,`,
    ],
    { input: `BEGIN TRANSACTION READ ONLY;\n${sql.trim()};\nROLLBACK;\n`, encoding: "utf8" },
  );
  const row = out.trim().split("\n").at(-1);
  const values = row.split(",").map(Number);
  if (values.length === 0 || values.some((n) => !Number.isFinite(n))) throw new Error(`Unexpected answer: ${row}`);
  return values;
}

const stats = { readAt: new Date().toISOString(), products: {} };
for (const [name, product] of Object.entries(products)) {
  const values = read(product.db, product.sql);
  if (values.length !== product.numbers.length)
    throw new Error(`${name}: ${values.length} values for ${product.numbers.length} labels`);
  stats.products[name] = product.numbers.map((what, i) => ({ value: values[i], what }));
  console.log(name, values.join(" / "));
}

writeFileSync(new URL("../src/data/stats.json", import.meta.url), `${JSON.stringify(stats, null, 2)}\n`);
console.log(`Written, read at ${stats.readAt}`);
