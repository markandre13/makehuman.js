import { fileURLToPath } from "node:url"
import { configDefaults, defineConfig } from "vitest/config"
import { playwright } from "@vitest/browser-playwright"
import { baseUrlPlugin, linkedPackageDirs } from "./vite.plugins.mts"

const root = fileURLToPath(new URL(".", import.meta.url))

export default defineConfig({
    plugins: [baseUrlPlugin()],
    server: {
        fs: {
            allow: [root, ...linkedPackageDirs()],
        },
    },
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
    test: {
        globals: true,
        silent: "passed-only",
        include: ["test/**/*.spec.ts"],
        exclude: [...configDefaults.exclude],
        browser: {
            enabled: true,
            headless: true,
            provider: playwright(),
            instances: [{ browser: "chromium" }],
            viewport: {
                width: 1024,
                height: 768,
            },
        },
        reporters: [["tree", { summary: false }]],
    },
})
