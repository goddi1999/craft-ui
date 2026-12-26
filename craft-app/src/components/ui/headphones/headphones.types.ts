import type { ModelLook, ModelProps, ModelView } from '@/components/ui/model-stage'

import type { HEADPHONE_COLORS, HEADPHONE_STATES } from './headphones.constants'

export type HeadphoneColor = keyof typeof HEADPHONE_COLORS
export type HeadphoneView = ModelView
export type HeadphoneLook = ModelLook
export type HeadphoneState = (typeof HEADPHONE_STATES)[number]

/**
 * `state` plays the way there: `flat` swivels the cups, `apart` pulls every part off, `playing`
 * nods to a beat. Back to `whole` undoes it. `color` is 'coral' unless it is set.
 */
export type HeadphonesProps = ModelProps<HeadphoneColor, HeadphoneState>
