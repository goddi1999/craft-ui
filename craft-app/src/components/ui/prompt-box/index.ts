export { PromptBox } from './PromptBox'
export type { PromptBoxProps } from './prompt-box.types'
// the parts, for composers that build their own field around the same status line and send button
export { SendButton, StatusLine } from './prompt-box-parts'
export {
  HEIGHT_SPRING,
  LINE_HEIGHT,
  LINGER_MS,
  MAX_HEIGHT,
  MORPH_SPRING,
  STATUS_SPRING,
} from './prompt-box.constants'
export { springTo } from './prompt-box.utils'
