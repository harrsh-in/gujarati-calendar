import { existsSync, readdirSync } from "node:fs";
import { fileURLToPath } from "node:url";

const fixturesDir = fileURLToPath(new URL("../../../data/fixtures", import.meta.url));

const fixtures = existsSync(fixturesDir)
  ? readdirSync(fixturesDir).filter((name) => name.endsWith(".json"))
  : [];

if (fixtures.length === 0) {
  console.log("no fixtures yet");
}
