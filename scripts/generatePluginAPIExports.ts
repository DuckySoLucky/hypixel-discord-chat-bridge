import { readFile, readdir } from "node:fs/promises";
import { saveFile } from "./utils.js";
import { upperFirst } from "../src/utils/stringUtils.ts";

const GENERATED_SUFFIX = " // GENERATED_LINE";
const generatedGroups: string[][] = [];

generatedGroups.push(
  await readdir("./src/types", { encoding: "utf-8" }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export * from "./types/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/utils", { encoding: "utf-8" }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export * from "./utils/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);

const extensionFileNameRegex = /(?:^|\/)(?<name>[\w-]+)\.js$/;
generatedGroups.push(
  await readdir("./src/discord/buttons", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./discord/buttons/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/discord/commands", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./discord/commands/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/discord/modals", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./discord/modals/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/discord/stringSelectMenus", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map(
        (file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./discord/stringSelectMenus/${file}";`
      )
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/minecraft/commands", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./minecraft/commands/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);
generatedGroups.push(
  await readdir("./src/scripts/scripts", { encoding: "utf-8", recursive: true }).then((files) =>
    files
      .filter((file) => file.endsWith(".ts") && !file.endsWith(".d.ts"))
      .map((file) => file.replaceAll(".ts", ".js"))
      .map((file) => `export type { default as ${upperFirst(file.match(extensionFileNameRegex)?.groups?.name ?? "UNKNOWN")} } from "./scripts/scripts/${file}";`)
      .sort((a, b) => a.localeCompare(b))
  )
);

const currentLines = await readFile("./src/plugin-api.ts", "utf-8").then((data) =>
  data.split("\n").filter((line) => {
    if (line.endsWith(GENERATED_SUFFIX)) return false;
    return true;
  })
);

await saveFile("./src/plugin-api.ts", [...generatedGroups.flatMap((group) => [...group.map((line) => `${line}${GENERATED_SUFFIX}`), ""]), ...currentLines].join("\n"));
process.exit(0);
