import { render } from 'preact'

import { trackInputModality } from '#lib/input-modality.ts'

import { StyleGuide } from './style-guide.tsx'

import '#theme.css'
import '#settings.css'
import './demo.css'

trackInputModality()
render(<StyleGuide />, document.querySelector('#app') ?? document.body)
