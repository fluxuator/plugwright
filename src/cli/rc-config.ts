// The config that `pw` gives to the build tool for a project that has only a JSON options file.
import { defineExtension } from '#bundler/index.ts'

import { readRcFile } from './rc-file.ts'

export default defineExtension(readRcFile(process.cwd()))
