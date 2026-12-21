import { classic } from '@/content/classic'
import { projects } from '@/content/projects'
import { districts, placeById, tourStops } from '@/content/world'
import type { District, DistrictId, Project } from '@/content/types'

/**
 * The classic projects page groups the projects the way the planet does:
 * by district, in the order the tour walks them. A collection place (such as
 * "Currently building") starts a new headed section inside its district.
 * Pure: no React, no DOM.
 */

export interface ProjectSection {
  id: string
  /** Absent for a district's first section, which sits under the district's own heading. */
  heading?: string
  projects: Project[]
  notes: Array<{ name: string; summary: string }>
}

export interface ProjectGroup {
  district: District
  sections: ProjectSection[]
}

export function projectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug)
}

function buildGroup(district: District): ProjectGroup {
  const sections: ProjectSection[] = [{ id: district.id, projects: [], notes: [] }]
  for (const placeId of tourStops[district.id]) {
    const place = placeById(placeId)
    if (!place) continue
    const { content } = place
    if (content.kind === 'project') {
      const project = projectBySlug(content.slug)
      if (project) sections[sections.length - 1]!.projects.push(project)
    } else if (content.kind === 'collection') {
      const section: ProjectSection = { id: place.id, heading: place.name, projects: [], notes: [] }
      for (const item of content.items) {
        if ('project' in item) {
          const project = projectBySlug(item.project)
          if (project) section.projects.push(project)
        } else {
          section.notes.push({ name: item.name, summary: item.summary })
        }
      }
      sections.push(section)
    }
  }
  return { district, sections }
}

/** The groups in `classic.projectGroups` order. */
export function projectGroups(): ProjectGroup[] {
  return classic.projectGroups.map((id) => buildGroup(districts.find((d) => d.id === id)!))
}

function groupProjects(group: ProjectGroup): Project[] {
  return group.sections.flatMap((s) => s.projects)
}

/** The district whose group holds this project. */
export function projectGroup(slug: string): DistrictId | undefined {
  return projectGroups().find((g) => groupProjects(g).some((p) => p.slug === slug))?.district.id
}

/** The projects either side of this one inside its group. */
export function neighbours(slug: string): { previous?: Project; next?: Project } {
  const group = projectGroups().find((g) => groupProjects(g).some((p) => p.slug === slug))
  if (!group) return {}
  const list = groupProjects(group)
  const i = list.findIndex((p) => p.slug === slug)
  const result: { previous?: Project; next?: Project } = {}
  if (i > 0) result.previous = list[i - 1]
  if (i < list.length - 1) result.next = list[i + 1]
  return result
}
