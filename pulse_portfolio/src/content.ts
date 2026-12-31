// Compile-time constraints for editable collections. These types add no runtime code.
export type NonEmpty<T> = readonly [T, ...T[]]
export type Pair = readonly [label: string, value: string]
export type Milestone = readonly [date: string, role: string, organization: string, description: string]

type Details = {
  id: number
  title: string
  year: string
  category: string
  context: string
  image: `/${string}`
  tech: NonEmpty<string>
  workflow: NonEmpty<Pair>
  description: string
  detail: string
}

export type WorkEntry = Details & (
  | { type: 'Project'; url: `https://github.com/${string}` | '' }
  | { type: 'Implementation'; employer: string; url: '' }
)
