/**
 * run.ts — tiny launcher so you can do:  npm run ex 01_firstGraph
 *
 * It dynamically imports the requested lesson file from src/. Each lesson exports a `main()`
 * function which this runner calls.
 */

const name = process.argv[2];

if (!name) {
  console.error("Usage: npm run ex <fileName>   e.g. npm run ex 01_firstGraph");
  process.exit(1);
}

const mod = await import(`./${name}.ts`);

if (typeof mod.main === "function") {
  await mod.main();
} else {
  console.error(`src/${name}.ts does not export a main() function.`);
  process.exit(1);
}
