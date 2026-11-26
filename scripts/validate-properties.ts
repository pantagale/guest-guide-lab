import path from "node:path";
import { listPropertySlugs, loadPropertyFromDir } from "../src/lib/property-loader";

function main(): void {
  const slugs = listPropertySlugs();
  if (slugs.length === 0) {
    console.error("No properties found in ./properties");
    process.exit(1);
  }

  let hasErrors = false;
  for (const slug of slugs) {
    const dir = path.join(process.cwd(), "properties", slug);
    try {
      const bundle = loadPropertyFromDir(dir, slug);
      console.log(
        `[OK] Property "${slug}" validated (${bundle.config.modules.length} modules, ${Object.keys(bundle.config.media.videos).length} video assets, 4 languages).`,
      );
    } catch (error) {
      hasErrors = true;
      console.error(`[FAIL] ${error instanceof Error ? error.message : String(error)}`);
    }
  }

  if (hasErrors) {
    process.exit(1);
  }
}

main();
