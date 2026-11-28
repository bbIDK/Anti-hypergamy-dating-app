/**
 * Face analysis boundary.
 *
 * The app talks to a FaceAnalyzer and nothing else, so the on-device demo
 * implementation below can be swapped for the real server-side model without
 * touching any screen. See docs/PLAN.md, "Face analysis", for the production design.
 */

export interface FaceAnalysis {
  /** A single, clear, front-facing face was found. */
  faceFound: boolean
  /** The selfie passed the liveness check (real person, not a photo of a photo). */
  live: boolean
  /** The selfie matches the profile photos. */
  matchesPhotos: boolean
  /** Hidden pool score prior, 0-100. Never shown to the user. */
  score: number
}

export interface FaceAnalyzer {
  analyze(selfie: string | null, photos: string[]): Promise<FaceAnalysis>
}

/**
 * DEMO ONLY. Produces a stable pseudo-score from the image bytes so the rest
 * of the product can be exercised end to end. It does not look at the face.
 */
export const demoAnalyzer: FaceAnalyzer = {
  async analyze(selfie, photos) {
    const src = selfie ?? photos[0] ?? 'demo'
    let h = 2166136261
    for (let i = 0; i < src.length; i += Math.max(1, Math.floor(src.length / 4000))) {
      h ^= src.charCodeAt(i)
      h = Math.imul(h, 16777619)
    }
    const unit = ((h >>> 0) % 1000) / 1000
    return { faceFound: true, live: true, matchesPhotos: true, score: 38 + unit * 30 }
  },
}

/** Shrinks a picked image so it can be previewed and stored locally. */
export function fileToDataUrl(file: File, max = 720): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onerror = () => reject(new Error('Could not read that file'))
    reader.onload = () => {
      const img = new Image()
      img.onerror = () => reject(new Error('That file is not an image'))
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height))
        const c = document.createElement('canvas')
        c.width = Math.round(img.width * scale)
        c.height = Math.round(img.height * scale)
        c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
        resolve(c.toDataURL('image/jpeg', 0.8))
      }
      img.src = reader.result as string
    }
    reader.readAsDataURL(file)
  })
}
