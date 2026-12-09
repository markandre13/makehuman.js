import { cpSync } from "node:fs"
import { resolve } from "node:path"
import { fileURLToPath } from "node:url"
import { defineConfig, type Plugin } from "vite"
import { baseUrlPlugin, linkedPackageDirs } from "./vite.plugins.mts"

const root = fileURLToPath(new URL(".", import.meta.url))

// the application loads its data files at runtime relative to index.html,
// so they need to be copied to the build output manually.
function copyStaticAssets(): Plugin {
    return {
        name: "makehuman:copy-static-assets",
        apply: "build",
        closeBundle() {
            cpSync(resolve(root, "data"), resolve(root, "dist", "data"), { recursive: true })
        },
    }
}

export default defineConfig({
    base: "./",
    oxc: {
        jsx: {
            development: false,
        },
    },
    optimizeDeps: {
        rolldownOptions: {
            transform: {
                jsx: {
                    development: false,
                },
            },
        },
    },
    server: {
        open: true,
        fs: {
            allow: [root, ...linkedPackageDirs()],
        },
    },
    build: {
        outDir: "dist",
        sourcemap: true,
        target: "es2024",
    },
    plugins: [baseUrlPlugin(), copyStaticAssets()],
})
