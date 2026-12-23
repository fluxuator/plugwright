import { ComponentChildren } from 'preact'
import { useLayoutEffect, useRef, useState } from 'preact/hooks'

import { applyTheme, Theme } from '#lib/appearance.ts'
import {
  AppearanceControl,
  PrefItem,
  SelectField,
  SettingsApp,
  SettingsCard,
  SettingsColumn,
  Toggle,
} from '#settings/index.ts'
import { IconName, SHAPES } from '#ui/icons.ts'
import {
  ActionButton,
  BottomActions,
  CountBadge,
  EmptyState,
  ErrorStatus,
  FieldError,
  Footer,
  GitHubLink,
  HelpIcon,
  HelpPopover,
  Icon,
  InfoChip,
  PopupStateAction,
  StateCircle,
  SuccessStatus,
  syncScrollEdges,
} from '#ui/index.ts'

const ICONS = Object.keys(SHAPES) as IconName[]
const COLORS = [
  '--bg',
  '--panel',
  '--surface',
  '--border',
  '--fg',
  '--muted',
  '--primary',
  '--color-active',
  '--color-error',
]
const GITHUB = 'https://github.com/fluxuator/plugwright'
const DELAYS = [
  { value: 30, label: '30 seconds' },
  { value: 60, label: '1 minute' },
  { value: null, label: 'Never' },
]

interface SampleProps {
  title: string
  wide?: boolean
  children: ComponentChildren
}

function Sample({ title, wide = false, children }: SampleProps) {
  return (
    <section className={wide ? 'card demo-wide' : 'card'}>
      <h2 className="card-title">{title}</h2>
      {children}
    </section>
  )
}

/** The cards an extension writes itself. The page around them is SettingsApp. */
function Preferences() {
  const [theme, setTheme] = useState<Theme>('system')
  const [enabled, setEnabled] = useState(true)
  const [delay, setDelay] = useState<number | null>(30)

  return (
    <>
      <SettingsColumn>
        <SettingsCard title="General" icon="gear">
          <PrefItem
            title="Enabled"
            hint="PrefItem with a Toggle."
            control={<Toggle label="Enabled" checked={enabled} onChange={setEnabled} />}
          />
          <PrefItem
            title="Clear after"
            hint="PrefItem with a SelectField."
            control={<SelectField label="Clear after" options={DELAYS} value={delay} onChange={setDelay} />}
          />
        </SettingsCard>
      </SettingsColumn>
      <SettingsColumn>
        <SettingsCard title="Appearance" icon="lightbulb">
          <AppearanceControl
            current={theme}
            onChange={(next) => {
              setTheme(next)
              applyTheme(next)
            }}
          />
        </SettingsCard>
      </SettingsColumn>
    </>
  )
}

function ScrollList() {
  const listRef = useRef<HTMLUListElement>(null)

  useLayoutEffect(() => {
    if (listRef.current) {
      syncScrollEdges(listRef.current)
    }
  }, [])

  return (
    <div className="scroll-frame demo-scroll">
      <ul ref={listRef} className="scroll-list" onScroll={(event) => syncScrollEdges(event.currentTarget)}>
        {ICONS.slice(0, 12).map((name) => (
          <li key={name}>{name}</li>
        ))}
      </ul>
    </div>
  )
}

function Components() {
  const [paused, setPaused] = useState(false)

  return (
    <div className="settings demo-sections">
      <Sample title="Buttons">
        <div className="demo-row">
          <ActionButton tone="enable" icon="check" label="Primary" onClick={() => undefined} />
          <ActionButton tone="secondary" icon="copy" label="Secondary" onClick={() => undefined} />
          <button type="button" className="button" disabled>
            Disabled
          </button>
        </div>
      </Sample>
      <Sample title="Badges">
        <div className="demo-row">
          <InfoChip text="Neutral" />
          <InfoChip text="Success" tone="success" />
          <InfoChip text="Warning" tone="warning" />
          <InfoChip text="Error" tone="error" />
          <CountBadge count={3} />
        </div>
      </Sample>
      <Sample title="Feedback">
        <div className="demo-row">
          <SuccessStatus>Copied</SuccessStatus>
          <ErrorStatus>Could not copy</ErrorStatus>
        </div>
        <FieldError id="demo-error">Enter a valid address.</FieldError>
      </Sample>
      <Sample title="Help popover">
        <div className="demo-row">
          <span>Open the help</span>
          <HelpPopover
            id="demo-help"
            dialogLabel="Help"
            heading="Help popover"
            triggerClassName="help-trigger"
            triggerLabel="Show help"
            triggerContent={<HelpIcon size="section" />}
          >
            <p>Closes on Escape, on a click outside and on scroll.</p>
          </HelpPopover>
        </div>
      </Sample>
      <Sample title="Popup action">
        <div className="demo-row">
          <PopupStateAction
            visual={<Icon name={paused ? 'clipboard' : 'globe'} className="popup-state-icon" />}
            label={paused ? 'Paused' : 'Active'}
            actionLabel={paused ? 'Resume' : 'Pause'}
            overlay={paused ? 'play' : 'pause'}
            swapLabel
            onClick={() => setPaused(!paused)}
          />
        </div>
      </Sample>
      <Sample title="State circle">
        <div className="demo-row">
          <StateCircle>
            <Icon name="globe" className="popup-state-icon" />
          </StateCircle>
          <StateCircle passive>
            <Icon name="ban" className="popup-state-icon" />
          </StateCircle>
        </div>
      </Sample>
      <Sample title="Bottom actions">
        <BottomActions>
          <ActionButton tone="enable" icon="check" label="Allow" onClick={() => undefined} />
          <ActionButton tone="secondary" icon="close" label="Cancel" onClick={() => undefined} />
        </BottomActions>
      </Sample>
      <Sample title="Scroll list with edge fades">
        <ScrollList />
      </Sample>
      <Sample title="GitHub link">
        <div className="demo-row">
          <GitHubLink href={GITHUB} />
        </div>
      </Sample>
      <Sample title="Empty state">
        <EmptyState
          icon="globe"
          tone="attention"
          title="Nothing here yet"
          description="Allow a website to start."
          actions={<ActionButton tone="enable" icon="check" label="Allow" onClick={() => undefined} />}
        />
      </Sample>
      <Sample title="Popup footer" wide>
        <Footer version="1.0.0" githubHref={GITHUB} privacyText="Local processing only." />
      </Sample>
      <Sample title="Colors" wide>
        <ul className="demo-grid">
          {COLORS.map((name) => (
            <li key={name}>
              <span className="demo-swatch" style={{ background: `var(${name})` }} />
              {name}
            </li>
          ))}
        </ul>
      </Sample>
      <Sample title={`Icons (${ICONS.length})`} wide>
        <ul className="demo-grid">
          {ICONS.map((name) => (
            <li key={name}>
              <Icon name={name} />
              {name}
            </li>
          ))}
        </ul>
      </Sample>
    </div>
  )
}

export function StyleGuide() {
  return (
    <>
      <SettingsApp
        app={{
          name: 'Plugwright',
          tagline: 'Style guide. This part is the standard Settings page.',
          links: {
            github: GITHUB,
            issues: `${GITHUB}/issues/new`,
            support: 'mailto:help@example.com',
            website: 'https://example.com',
            privacy: 'https://example.com/privacy',
            kofi: 'https://ko-fi.com/fluxuator',
          },
          trust: {
            title: 'Your data stays private.',
            text: 'Settings stay in this browser.',
            checks: ['No tracking', 'No telemetry'],
          },
        }}
        version="1.0.0"
        diagnostics={() => 'Version: 1.0.0'}
        diagnosticsNote="The report contains only the version."
      >
        <Preferences />
      </SettingsApp>
      <Components />
    </>
  )
}
