import activity from '../assets/icons/activity.svg?raw'
import alertCircle from '../assets/icons/alert-circle.svg?raw'
import ban from '../assets/icons/ban.svg?raw'
import check from '../assets/icons/check.svg?raw'
import chevronDown from '../assets/icons/chevron-down.svg?raw'
import chevronRight from '../assets/icons/chevron-right.svg?raw'
import circleCheck from '../assets/icons/circle-check.svg?raw'
import circleX from '../assets/icons/circle-x.svg?raw'
import clipboard from '../assets/icons/clipboard.svg?raw'
import clipboardX from '../assets/icons/clipboard-x.svg?raw'
import clock from '../assets/icons/clock.svg?raw'
import close from '../assets/icons/close.svg?raw'
import code from '../assets/icons/code.svg?raw'
import commandKey from '../assets/icons/command-key.svg?raw'
import controlKey from '../assets/icons/control-key.svg?raw'
import cookie from '../assets/icons/cookie.svg?raw'
import copy from '../assets/icons/copy.svg?raw'
import database from '../assets/icons/database.svg?raw'
import external from '../assets/icons/external.svg?raw'
import fingerprint from '../assets/icons/fingerprint.svg?raw'
import gear from '../assets/icons/gear.svg?raw'
import github from '../assets/icons/github.svg?raw'
import globe from '../assets/icons/globe.svg?raw'
import help from '../assets/icons/help.svg?raw'
import keyRound from '../assets/icons/key-round.svg?raw'
import keyboard from '../assets/icons/keyboard.svg?raw'
import layers from '../assets/icons/layers.svg?raw'
import lightbulb from '../assets/icons/lightbulb.svg?raw'
import mail from '../assets/icons/mail.svg?raw'
import optionKey from '../assets/icons/option-key.svg?raw'
import pause from '../assets/icons/pause.svg?raw'
import pauseCircle from '../assets/icons/pause-circle.svg?raw'
import play from '../assets/icons/play.svg?raw'
import radar from '../assets/icons/radar.svg?raw'
import refresh from '../assets/icons/refresh.svg?raw'
import search from '../assets/icons/search.svg?raw'
import shieldAlert from '../assets/icons/shield-alert.svg?raw'
import shieldCheck from '../assets/icons/shield-check.svg?raw'
import shieldOff from '../assets/icons/shield-off.svg?raw'
import shieldPlus from '../assets/icons/shield-plus.svg?raw'
import shiftKey from '../assets/icons/shift-key.svg?raw'
import tag from '../assets/icons/tag.svg?raw'
import trash2 from '../assets/icons/trash2.svg?raw'
import triangle from '../assets/icons/triangle.svg?raw'

/**
 * The source of every icon, one SVG file each in `src/assets/icons`. To change an icon, replace its file and keep the
 * 256x256 viewBox of Phosphor (https://phosphoricons.com, regular weight). Only the shapes inside <svg> are used.
 */
export const ICONS = {
  keyboard,
  globe,
  activity,
  radar,
  play,
  pause,
  pauseCircle,
  copy,
  gear,
  clock,
  triangle,
  circleCheck,
  circleX,
  ban,
  tag,
  fingerprint,
  alertCircle,
  refresh,
  search,
  shieldOff,
  shieldAlert,
  shieldPlus,
  shieldCheck,
  check,
  code,
  keyRound,
  external,
  close,
  lightbulb,
  help,
  github,
  trash2,
  optionKey,
  shiftKey,
  controlKey,
  commandKey,
  clipboard,
  clipboardX,
  mail,
  database,
  layers,
  cookie,
  chevronRight,
  chevronDown,
}

export type IconName = keyof typeof ICONS
