/*
 * Everything that needs three.js. `RetroController` loads this file on demand, so three.js stays
 * out of the bundle of every page that does not show the pad.
 */
export { createStage, type RetroControllerStage } from './create-stage'
