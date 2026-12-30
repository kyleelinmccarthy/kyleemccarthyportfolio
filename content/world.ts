import type { District, DistrictId, Place } from './types'
import { onTheGo } from './onTheGo'

export const districts: District[] = [
  { id: 'works', name: 'Professional Projects', blurb: 'What I build for a living', color: '#4C7DFF', center: { lat: 20, lon: -18 }, radius: 34 },
  { id: 'frenzy', name: 'Indie Game Dev', blurb: 'Tiny Frenzy Games, a one-person studio', color: '#FF6FA3', center: { lat: -8, lon: 64 }, radius: 27 },
  { id: 'hours', name: 'Personal Projects', blurb: 'Apps I built for family and friends', color: '#FF9B54', center: { lat: -28, lon: -92 }, radius: 26 },
  { id: 'studio', name: 'Art & Design', blurb: 'Drawings, paintings and tattoo designs', color: '#8B6CFF', center: { lat: 44, lon: 122 }, radius: 21 },
  { id: 'home', name: 'About Me', blurb: 'Who I am, how I work and how to reach me', color: '#2EC4B6', center: { lat: -36, lon: 166 }, radius: 27 },
]

/** Every place. The tour's order is `tourOrder`, below. */
export const places: Place[] = [
  { id: 'home', district: 'home', name: 'Home', descriptor: 'About me', at: { lat: -31, lon: 160 }, model: 'house', height: 1.2, content: { kind: 'about' } },
  { id: 'work-philosophy', district: 'home', name: 'Work philosophy', descriptor: 'How I approach the job', at: { lat: -27, lon: 173 }, model: 'flags', height: 1.3, content: { kind: 'principles' } },
  { id: 'beacon', district: 'works', name: 'Beacon', descriptor: 'Engineering operations platform', at: { lat: 33, lon: -40 }, model: 'lighthouse', height: 2.4, content: { kind: 'project', slug: 'beacon' } },
  { id: '403hq', district: 'works', name: '403HQ', descriptor: 'Retirement plan portal', at: { lat: 24, lon: -12 }, model: 'towers', height: 2.3, content: { kind: 'project', slug: '403hq' } },
  { id: 'aura', district: 'works', name: 'AURA', descriptor: 'Accessibility toolbar', at: { lat: 11, lon: -30 }, model: 'signal-mast', height: 2.2, content: { kind: 'project', slug: 'aura' } },
  { id: 'ruckus', district: 'works', name: 'Ruckus', descriptor: 'Eleven multiplayer games', at: { lat: 9, lon: -9 }, model: 'big-top', height: 1.5, content: { kind: 'project', slug: 'ruckus' } },
  { id: 'nbs-website', district: 'works', name: 'NBS Website', descriptor: 'Company website', at: { lat: 27, lon: -27 }, model: 'civic', height: 1.1, content: { kind: 'project', slug: 'nbs-website' } },
  { id: 'on-the-go', district: 'works', name: 'Currently building', descriptor: 'Projects underway at work', at: { lat: 16, lon: 2 }, model: 'construction', height: 2.2, content: { kind: 'collection', items: onTheGo } },
  { id: 'tiny-frenzy-games', district: 'frenzy', name: 'Tiny Frenzy Games', descriptor: 'Studio site', at: { lat: -1, lon: 60 }, model: 'studio', height: 1.5, content: { kind: 'project', slug: 'tiny-frenzy-games' } },
  { id: 'eliminated', district: 'frenzy', name: 'Eliminated', descriptor: 'Party game, 4–16 players', at: { lat: -13, lon: 53 }, model: 'playground', height: 1.9, content: { kind: 'project', slug: 'eliminated' } },
  { id: 'eliminated-site', district: 'frenzy', name: 'Eliminated — the website', descriptor: 'Marketing site and press kit', at: { lat: -19, lon: 67 }, model: 'billboard', height: 1.7, content: { kind: 'project', slug: 'eliminated-site' }, poster: '/media/eliminated/hero.jpg', posterSize: [920, 430] },
  { id: 'jimothy-and-pidge', district: 'frenzy', name: 'Jimothy & Pidge', descriptor: 'Shenanigans in Seattle', at: { lat: -5, lon: 74 }, model: 'alley', height: 2.5, content: { kind: 'project', slug: 'jimothy-and-pidge' }, weather: 'rain', poster: '/media/jimothy-and-pidge/hero.jpg', posterSize: [1232, 706] },
  { id: 'kingdoms-and-crowns', district: 'hours', name: 'Kingdoms & Crowns', descriptor: 'Homeschool planner with a 3D game', at: { lat: -24, lon: -96 }, model: 'castle', height: 2.3, content: { kind: 'project', slug: 'kingdoms-and-crowns' } },
  { id: 'the-organizer', district: 'hours', name: 'The Organizer', descriptor: 'Budget, chores, meals and garden', at: { lat: -34, lon: -104 }, model: 'command-center', height: 1.85, content: { kind: 'project', slug: 'the-organizer' } },
  { id: 'ember-tattoo', district: 'hours', name: 'Ember Tattoo', descriptor: 'Website for a tattoo studio', at: { lat: -36, lon: -80 }, model: 'tattoo-shop', height: 1.5, content: { kind: 'project', slug: 'ember-tattoo' } },
  { id: 'art', district: 'studio', name: 'Art', descriptor: 'Digital, pencil, ink and paint', at: { lat: 47, lon: 116 }, model: 'easel', height: 1.6, content: { kind: 'gallery', set: 'art' }, poster: '/media/art/arcanevi.jpg', posterSize: [1600, 1013] },
  { id: 'tattoo-designs', district: 'studio', name: 'Tattoo designs', descriptor: 'Drawn for people who got them', at: { lat: 40, lon: 130 }, model: 'drafting-table', height: 1.4, content: { kind: 'gallery', set: 'tattoo' }, poster: '/media/tattoo/wrench-and-daisies.jpg', posterSize: [1600, 2009] },
  { id: 'off-the-clock', district: 'home', name: 'Off the clock', descriptor: 'What I do for fun', at: { lat: -44, lon: -177 }, model: 'mountain', height: 1.9, content: { kind: 'interests' } },
  { id: 'post', district: 'home', name: 'Send me a letter', descriptor: 'Contact', at: { lat: -41, lon: 153 }, model: 'postbox', height: 1.0, content: { kind: 'contact' } },
  { id: 'dnd4noobs', district: 'hours', name: 'dnd4noobs', descriptor: 'Learn to play D&D, with Pip', at: { lat: -14, lon: -84 }, model: 'tavern', height: 1.7, content: { kind: 'project', slug: 'dnd4noobs' } },
  { id: 'syncbridge', district: 'works', name: 'SyncBridge', descriptor: 'Take-home for job candidates', at: { lat: -2, lon: -21 }, model: 'bridge', height: 1.1, content: { kind: 'project', slug: 'syncbridge' } },
]

/**
 * The order the districts are numbered and toured in. (`districts` and `places`
 * keep their own order above: the seeded layout of trees and buildings reads
 * them, so reordering those would move the scenery.)
 */
export const districtOrder: District['id'][] = ['home', 'works', 'hours', 'frenzy', 'studio']

/** The districts as the visitor meets them: legend, index and tour. */
export const tourDistricts: District[] = districtOrder.map((id) => districts.find((d) => d.id === id)!)

/** Where the tour ends, whichever district it stands in: the letterbox, so writing to her comes after everything there is to see. */
export const tourFinale = 'post'

/**
 * Each district's stops, in the order the tour walks them. Set here rather than taken from `places`, whose
 * order is fixed by the scenery. Every place but the finale appears once, in its own district (tested).
 */
export const tourStops: Record<DistrictId, string[]> = {
  home: ['home', 'work-philosophy', 'off-the-clock'],
  works: ['beacon', '403hq', 'aura', 'ruckus', 'nbs-website', 'syncbridge', 'on-the-go'],
  hours: ['kingdoms-and-crowns', 'the-organizer', 'ember-tattoo', 'dnd4noobs'],
  frenzy: ['tiny-frenzy-games', 'eliminated', 'eliminated-site', 'jimothy-and-pidge'],
  studio: ['art', 'tattoo-designs'],
}

/** The tour: district by district in `districtOrder`, each district's `tourStops`, and the finale last of all. */
export const tourOrder: string[] = [...districtOrder.flatMap((id) => tourStops[id]), tourFinale]

export function placeById(id: string): Place | undefined {
  return places.find((p) => p.id === id)
}
