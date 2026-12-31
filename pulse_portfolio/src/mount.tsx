import { createRoot } from 'react-dom/client'
import '@fontsource-variable/noto-sans'
import '@fontsource-variable/noto-sans-mono'
import { profile } from './data'
import './desktop.css'
import Desktop from './Desktop'
import './skins.css'

document.documentElement.style.setProperty('--portrait', 'url(' + JSON.stringify(profile.portrait) + ')')
createRoot(document.getElementById('root')!).render(<Desktop />)
