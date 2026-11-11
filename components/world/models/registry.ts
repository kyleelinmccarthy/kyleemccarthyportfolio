import type { ComponentType } from 'react'
import type { District, ModelKey, Place } from '@/content/types'
import { GenericModel } from './GenericModel'

/** What every landmark is drawn from: its place, and the district it stands in. */
export interface ModelProps {
  place: Place
  district: District
}

/**
 * Model key → the component that draws that landmark, in model units: standing
 * on y = 0, facing +Z (south), about `place.height` tall. Every key draws the
 * generic building until its own landmark is built.
 */
export const MODELS: Record<ModelKey, ComponentType<ModelProps>> = {
  generic: GenericModel,
  lighthouse: GenericModel,
  towers: GenericModel,
  'signal-mast': GenericModel,
  'big-top': GenericModel,
  civic: GenericModel,
  construction: GenericModel,
  studio: GenericModel,
  playground: GenericModel,
  billboard: GenericModel,
  alley: GenericModel,
  castle: GenericModel,
  'piggy-bank': GenericModel,
  'tattoo-shop': GenericModel,
  easel: GenericModel,
  'drafting-table': GenericModel,
  house: GenericModel,
  flags: GenericModel,
  mountain: GenericModel,
  postbox: GenericModel,
}

/** The component for a model key, or the generic building for a key with none. */
export function modelFor(key: ModelKey): ComponentType<ModelProps> {
  return Object.hasOwn(MODELS, key) ? MODELS[key] : MODELS.generic
}
