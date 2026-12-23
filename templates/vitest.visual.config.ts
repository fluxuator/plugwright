import { playwright } from '@vitest/browser-playwright'
import { createVisualVitestConfig } from '@fluxuator/plugwright/vite'

export default createVisualVitestConfig({
  include: ['src/visual/**/*.spec.tsx'],
  provider: playwright(),
})
