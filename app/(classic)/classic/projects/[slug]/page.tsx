import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { ProjectDetail } from '@/components/classic/ProjectDetail'
import { projects } from '@/content/projects'
import { projectMetadata } from '@/lib/classic/metadata'
import { projectBySlug } from '@/lib/classic/projects'

export const dynamicParams = false

export function generateStaticParams() {
  return projects.map((p) => ({ slug: p.slug }))
}

type Props = { params: Promise<{ slug: string }> }

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const project = projectBySlug(slug)
  return project ? projectMetadata(project) : {}
}

export default async function ClassicProject({ params }: Props) {
  const { slug } = await params
  const project = projectBySlug(slug)
  if (!project) notFound()
  return <ProjectDetail project={project} />
}
