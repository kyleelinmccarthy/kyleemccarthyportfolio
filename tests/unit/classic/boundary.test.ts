import { describe, it, expect } from 'vitest'
import { clientPackages, reachableFiles, threePackages } from '../importGraph'

const ENTRY = 'app/(classic)/classic/layout.tsx'

describe('the classic layout stays off the planet', () => {
  it('loads no three.js or react-three-fiber in the browser', () => {
    expect(threePackages(clientPackages(ENTRY))).toEqual([])
  })

  it('reaches nothing under components/world', () => {
    const files = reachableFiles(ENTRY)
    expect(files.length).toBeGreaterThan(5)
    expect(files.filter((f) => f.startsWith('components/world/'))).toEqual([])
  })
})
