import type { DrawingView } from '../controller-blueprint.types'
import { VIEW_INFO } from './annotations'

/** Every drawing there is, sides first, then the details. */
export const DRAWING_VIEWS = Object.keys(VIEW_INFO) as DrawingView[]

export const drawingTitle = (view: DrawingView) => VIEW_INFO[view].title
