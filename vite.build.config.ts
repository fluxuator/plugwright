import { globSync } from 'node:fs'
import { defaultClientConditions, defineConfig } from 'vite'

// Ships each source file as its own module, and compiles the SCSS modules, so an extension needs no Sass.
export default defineConfig({
  resolve: { conditions: ['plugwright-source', ...defaultClientConditions] },
  css: {
    modules: {
      generateScopedName: 'pw-[local]-[hash:base64:5]',
    },
  },
  oxc: {
    jsx: {
      runtime: 'automatic',
      importSource: 'preact',
    },
  },
  build: {
    target: 'esnext',
    minify: false,
    lib: {
      entry: globSync('src/**/*.{ts,tsx}', {
        exclude: ['src/**/*.{spec,d}.{ts,tsx}', 'src/testing/jest-dom-setup.ts'],
      }),
      formats: ['es'],
      cssFileName: 'components',
    },
    rolldownOptions: {
      external: (id) => !/^[./#]|^src\//.test(id),
      output: {
        preserveModules: true,
        preserveModulesRoot: 'src',
        entryFileNames: '[name].js',
      },
    },
  },
})
