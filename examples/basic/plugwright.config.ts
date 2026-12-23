import { defineExtension } from '@fluxuator/plugwright/wxt'

export default defineExtension({
  manifest: {
    name: 'Plugwright example',
    description: 'The smallest extension with the standard Settings page.',
    version: '1.0.0',
    permissions: ['storage'],
  },
})
