#!/usr/bin/env node

const { execSync } = require("node:child_process");
const semver = require("semver");
const { program } = require("commander");

program
  .name("npm-view")
  .description(
    "List NPM package versions with optional semver filters (uses npm view <package> versions under the hood)",
  )
  .argument("<package>", "NPM package name")
  .option("-f, --from <version>", "only versions >= this version")
  .option("-t, --to <version>", "only versions <= this version")
  .option(
    "-M, --major <number>",
    "only versions within this major version (e.g. 2 for 2.x.x)",
    (v) => Number.parseInt(v, 10),
  )
  .option(
    "-r, --range <range>",
    'semver range (e.g. "^2.0.0" or ">=1.0.0 <2.0.0")',
  )
  .option("--prerelease", "include prerelease versions (default: excluded)")
  .option("-n, --limit <number>", "maximum number of versions to output", (v) =>
    Number.parseInt(v, 10),
  )
  .option(
    "--sort <order>",
    "sort order: asc (oldest first) or desc (newest first)",
    "desc",
  )
  .option("--json", "output as JSON array")
  .option(
    "--latest-per-major",
    "show only the latest version per major version",
  )
  .option("--valid-only", "skip invalid semver entries from registry output")
  .option("--registry <url>", "use custom registry URL")
  .parse();

const opts = program.opts();
const pkg = program.args[0];

function exitError(message) {
  console.error("npm-view:", message);
  process.exit(1);
}

function fetchVersions(packageName, registryUrl) {
  const args = ["view", packageName, "versions", "--json"];
  if (registryUrl) args.push("--registry", registryUrl);
  try {
    const out = execSync(`npm ${args.join(" ")}`, {
      encoding: "utf8",
      maxBuffer: 10 * 1024 * 1024,
    });
    const data = JSON.parse(out);
    if (Array.isArray(data)) return data;
    if (data.versions && typeof data.versions === "object")
      return Object.keys(data.versions);
    return [];
  } catch (err) {
    if (
      err.stderr &&
      (err.stderr.includes("404") || err.stderr.includes("Not Found"))
    ) {
      exitError(
        `Package "${packageName}" not found. Check the name or registry.`,
      );
    }
    if (err.stderr) {
      exitError(err.stderr.trim() || err.message);
    }
    exitError(err.message || "Failed to fetch versions.");
  }
}

function applyFilters(versions, options) {
  let list = versions;
  if (options.validOnly) list = list.filter((v) => semver.valid(v));
  if (!options.prerelease) list = list.filter((v) => !semver.prerelease(v));
  if (options.from) {
    const fromVer = semver.valid(options.from);
    if (!fromVer) exitError(`Invalid --from version: ${options.from}`);
    list = list.filter((v) => semver.gte(v, fromVer));
  }
  if (options.to) {
    const toVer = semver.valid(options.to);
    if (!toVer) exitError(`Invalid --to version: ${options.to}`);
    list = list.filter((v) => semver.lte(v, toVer));
  }
  if (options.major != null) {
    const range = `${options.major}.x.x`;
    list = list.filter((v) => semver.satisfies(v, range));
  }
  if (options.range)
    list = list.filter((v) => semver.satisfies(v, options.range));
  return list;
}

function latestPerMajor(versions, order) {
  const byMajor = new Map();
  for (const v of versions) {
    const major = semver.major(v);
    if (!byMajor.has(major) || semver.gt(v, byMajor.get(major)))
      byMajor.set(major, v);
  }
  return Array.from(byMajor.values()).sort(order);
}

function main() {
  let versions = fetchVersions(pkg, opts.registry);
  if (versions.length === 0)
    exitError(`No versions returned for package "${pkg}".`);

  versions = applyFilters(versions, opts);
  const order =
    opts.sort === "asc" ? semver.compare : (a, b) => semver.compare(b, a);
  versions.sort(order);
  if (opts.latestPerMajor) versions = latestPerMajor(versions, order);
  if (opts.limit != null && opts.limit > 0)
    versions = versions.slice(0, opts.limit);

  if (versions.length === 0) exitError("No versions match the given filters.");
  if (opts.json) console.log(JSON.stringify(versions, null, 0));
  else versions.forEach((v) => console.log(v));
}

main();
