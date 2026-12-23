import { useId, useState } from 'preact/hooks'

import { announce } from '../ui/announce.ts'
import { copyText } from '../ui/copy-text.ts'
import { SuccessStatus } from '../ui/feedback-status.tsx'
import { Icon } from '../ui/icon.tsx'

type Outcome = 'idle' | 'copied' | 'failed'

const COPY_FAILED = 'Could not copy. Select the text and copy it.'
const BUILD_FAILED = 'Could not create the report.'

export interface SupportCardProps {
  appName: string
  issuesHref?: string | null
  supportHref?: string | null
  /** Builds the plain text report on request. Without it the card shows only the links. */
  diagnostics?: () => string | Promise<string>
  /** What the report leaves out. Write it per extension, because only the extension knows its report. */
  diagnosticsNote?: string
}

/**
 * Support and diagnostics. The report is built when the user asks, shown in full, and copied only on a second
 * click. Nothing is sent automatically.
 */
export function SupportCard({ appName, issuesHref, supportHref, diagnostics, diagnosticsNote }: SupportCardProps) {
  const [report, setReport] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [buildFailed, setBuildFailed] = useState(false)
  const [outcome, setOutcome] = useState<Outcome>('idle')
  const id = useId()

  if (!issuesHref && !supportHref && !diagnostics) {
    return null
  }

  const preview = async (): Promise<void> => {
    if (!diagnostics) {
      return
    }

    setBusy(true)
    setBuildFailed(false)
    setOutcome('idle')
    try {
      setReport(await diagnostics())
    } catch {
      setReport(null)
      setBuildFailed(true)
    } finally {
      setBusy(false)
    }
  }

  const copy = async (): Promise<void> => {
    const ok = await copyText(report ?? '')

    setOutcome(ok ? 'copied' : 'failed')
    announce(ok ? 'Report copied' : 'Could not copy the report')
  }

  const close = (): void => {
    setReport(null)
    setOutcome('idle')
  }

  return (
    <section className="card support-card" aria-labelledby={`${id}-title`}>
      <div className="card-title">
        <Icon name="help" className="card-icon card-icon-muted" />
        <span id={`${id}-title`}>{diagnostics ? 'Support & diagnostics' : 'Support'}</span>
      </div>
      {diagnostics && (
        <p className="pref-hint">
          If {appName} does not work, add a diagnostic report to your issue or support message.
        </p>
      )}
      <div className="support-actions support-actions-main">
        {diagnostics && (
          <button
            type="button"
            className="button"
            onClick={() => void preview()}
            disabled={busy}
            aria-expanded={report !== null}
          >
            <Icon name="clipboard" className="button-icon" />
            Copy diagnostics
          </button>
        )}
        {issuesHref && (
          <a className="button" href={issuesHref} target="_blank" rel="noopener noreferrer">
            <Icon name="github" className="button-icon" />
            Report an issue
            <Icon name="external" className="external-mark" />
          </a>
        )}
        {supportHref && (
          <a
            className="button"
            href={supportHref}
            {...(supportHref.startsWith('mailto:') ? {} : { target: '_blank', rel: 'noopener noreferrer' })}
          >
            <Icon name="mail" className="button-icon" />
            Contact support
          </a>
        )}
      </div>
      {buildFailed && (
        <p className="support-result-error" role="alert">
          {BUILD_FAILED}
        </p>
      )}
      {report !== null && (
        <div className="diagnostics-preview-block">
          <p className="pref-hint" id={`${id}-report`}>
            {appName} copies exactly this text:
          </p>
          <textarea
            className="diagnostics-preview"
            readOnly
            rows={12}
            // eslint-disable-next-line react/dom-no-unknown-property -- Preact uses the HTML attribute name
            spellcheck={false}
            aria-labelledby={`${id}-report`}
            value={report}
          />
          <div className="support-preview-actions">
            <div className="support-result" role="status" aria-live="polite">
              {outcome === 'copied' && <SuccessStatus>Report copied</SuccessStatus>}
              {outcome === 'failed' && <span className="support-result-error">{COPY_FAILED}</span>}
            </div>
            <div className="support-buttons">
              <button type="button" className="button support-dismiss" onClick={close}>
                {outcome === 'copied' ? 'Close' : 'Cancel'}
              </button>
              <button type="button" className="button primary" onClick={() => void copy()}>
                Copy report
              </button>
            </div>
          </div>
        </div>
      )}
      {diagnosticsNote && (
        <p className="support-privacy">
          <Icon name="shieldCheck" className="support-privacy-icon" />
          <span>{diagnosticsNote}</span>
        </p>
      )}
    </section>
  )
}
