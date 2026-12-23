import { render } from 'preact'

import { trackInputModality } from '../src/lib/input-modality.ts'

import { StyleGuide } from './style-guide.tsx'

import '../src/theme.css'
import '../src/settings.css'
import './demo.css'

trackInputModality()
render(<StyleGuide />, document.querySelector('#app') ?? document.body)
