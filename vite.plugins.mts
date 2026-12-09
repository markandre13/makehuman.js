import { existsSync, realpathSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import type { Plugin } from "vite"

const root = fileURLToPath(new URL(".", import.meta.url))

// packages linked with `npm link` live outside the project root, which vite
// does not serve by default
export function linkedPackageDirs(): string[] {
    return ["toad.js", "toad.jsx"]
        .map((name) => resolve(root, "node_modules", name))
        .filter((dir) => existsSync(dir))
        .map((dir) => realpathSync(dir))
}

// the tsconfig.json "baseUrl": "src" lets modules import each other as
// "render/RenderView" or "Application", which vite does not know about
export function baseUrlPlugin(): Plugin {
    return {
        name: "makehuman:baseurl",
        enforce: "pre",
        resolveId(source, importer) {
            if (source.startsWith(".") || source.startsWith("/") || importer?.includes("node_modules")) {
                return null
            }
            for (const ext of [".ts", ".tsx"]) {
                const file = resolve(root, "src", source + ext)
                if (existsSync(file)) {
                    return file
                }
            }
            return null
        },
    }
}
