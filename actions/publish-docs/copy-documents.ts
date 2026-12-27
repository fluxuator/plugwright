// Copies the documents that a project publishes on the website. Only the listed files are copied.
// Usage: DOCUMENTS='source:target' lines, node copy-documents.ts <sourceDir> <targetDir>
import { copyFileSync, existsSync, mkdirSync, readFileSync } from 'node:fs'
import { join } from 'node:path'

/** Every line is checked before the first copy, so a bad document publishes nothing. */
export const copyDocuments = (sourceDir: string, targetDir: string, lines: string): void => {
  const documents = lines
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [source = '', target = ''] = line.split(':')
      const path = join(sourceDir, source)

      if (!source || !target) {
        throw new Error(`Expected "source:target", got "${line}"`)
      }
      if (!existsSync(path)) {
        throw new Error(`${source} does not exist`)
      }
      // Publishing notes and author comments are not for the public.
      if (readFileSync(path, 'utf8').includes('<!--')) {
        throw new Error(`${source} holds an HTML comment`)
      }

      return {
        path,
        target,
      }
    })

  // GitHub does not enforce a required input, and an empty list would leave old pages online.
  if (documents.length === 0) {
    throw new Error('No documents are listed')
  }

  mkdirSync(targetDir, { recursive: true })
  for (const { path, target } of documents) {
    copyFileSync(path, join(targetDir, target))
  }
}

if (import.meta.main) {
  const [sourceDir, targetDir] = process.argv.slice(2)

  if (!sourceDir || !targetDir) {
    throw new Error('Usage: node copy-documents.ts <sourceDir> <targetDir>')
  }
  copyDocuments(sourceDir, targetDir, process.env.DOCUMENTS ?? '')
}
