import { readdirSync } from 'node:fs'
import { join } from 'node:path'
import { describe, it, expect } from 'vitest'
import { clientPackages, reachableFiles, threePackages } from '../importGraph'

/** Every page.tsx under a folder, relative to the project, with `/` separators. */
function pagesUnder(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: 'utf8' })
    .filter((f) => /(^|[\\/])page\.tsx$/.test(f))
    .map((f) => join(dir, f).replace(/\\/g, '/'))
}

/** The classic layout, each classic page, and the root 404, which serves the classic 404 under /classic. */
const ENTRIES = ['app/(classic)/classic/layout.tsx', ...pagesUnder('app/(classic)'), 'app/not-found.tsx']

describe('the classic site stays off the planet', () => {
  it('finds every classic page', () => {
    expect(ENTRIES).toContain('app/(classic)/classic/page.tsx')
    expect(ENTRIES).toContain('app/(classic)/classic/projects/[slug]/page.tsx')
    expect(ENTRIES.length).toBeGreaterThanOrEqual(9)
  })

  describe.each(ENTRIES)('%s', (entry) => {
    it('loads no three.js or react-three-fiber in the browser', () => {
      expect(threePackages(clientPackages(entry))).toEqual([])
    })

    it('reaches nothing under components/world', () => {
      const files = reachableFiles(entry)
      expect(files.length).toBeGreaterThan(1)
      expect(files.filter((f) => f.startsWith('components/world/'))).toEqual([])
    })
  })
})
