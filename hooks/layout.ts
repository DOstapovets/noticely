import type { GithubStatus, Issue, Priority, Pull } from '../types'
import { MINUTE } from './context'

export const count = (n: number) => (n === 1 ? '1 issue' : `${n} issues`)

// Highest first: the order of the pane's groups and of `/noticely` as text.
export const PRIORITIES = [
  { value: 'high', label: 'High', color: 'error' },
  { value: 'medium', label: 'Medium', color: 'warning' },
  { value: 'low', label: 'Low', color: 'remember' },
] as const

// An issue noted before priorities existed, or without one, is medium.
export const rank = (issue: Issue) => PRIORITIES.findIndex(p => p.value === (issue.priority ?? 'medium'))

// The groups the pane shows, highest first, each newest first; a group with no issue is left out.
export const groupIssues = (shown: Issue[], folded: Priority[]) =>
  PRIORITIES.map((priority, i) => ({
    priority,
    items: shown.filter(issue => rank(issue) === i).sort((a, b) => b.createdAt - a.createdAt || b.id - a.id),
    isOpen: !folded.includes(priority.value),
  })).filter(g => g.items.length > 0)

// A detail longer than this many card lines is cut; the GitHub issue keeps it whole.
export const DETAIL_LINES = 3

export const clip = (value: string, max: number) => (value.length > max ? `${value.slice(0, max - 1).trimEnd()}…` : value)

// The characters a note keeps of each field. The store is one JSON file for
// every project and refuses a write past 4 MiB, so a pasted log must not go in
// whole. 4000 is a screenful of detail, far more than a card shows.
export const LIMITS = { title: 200, detail: 4000, file: 500 } as const

// Which card: one of this project's issues, another project's, read only, a resolved one, read
// only too and told by when it was resolved, or a comment in the code.
export type CardKind = 'own' | 'readOnly' | 'done' | 'code'

// The links under a card's detail, each its label and status: `↗ Issue #42 (open)`, `⎇ PR #43 (draft)`.
export const issueLink = (url: string, github?: GithubStatus) => ({
  label: `↗ Issue #${url.split('/').pop()}`,
  status: github ? ` (open${github.board ? ` · ${github.board}` : ''})` : '',
})
// A GitLab merge request is `!12`, as GitLab writes it.
export const pullLink = (pull: Pull) => ({
  label: pull.url.includes('/-/merge_requests/') ? `⎇ MR !${pull.number}` : `⎇ PR #${pull.number}`,
  status: ` (${pull.state === 'MERGED' ? 'merged' : pull.state === 'CLOSED' ? 'closed' : pull.isDraft ? 'draft' : 'open'})`,
})
// Columns between the two links on their line.
export const LINK_GAP = 3

// A project's name: `owner/repo` from its remote, else its directory's.
export const projectName = (root: string, remote?: string) =>
  remote?.replace(/\.git$/, '').match(/([^/:]+\/[^/:]+)$/)?.[1] ?? root.split('/').filter(Boolean).pop() ?? root

const two = (n: number) => String(n).padStart(2, '0')

// When it was noted, compactly: how long ago within a day, the date and time
// after that, the year too when it is not this one.
export const age = (at: number, now: number) => {
  const minutes = Math.floor((now - at) / MINUTE)

  if (minutes < 1) return 'just now'
  if (minutes < 60) return `${minutes}m ago`
  if (minutes < 24 * 60) return `${Math.floor(minutes / 60)}h ago`

  const date = new Date(at)
  const year = date.getFullYear() === new Date(now).getFullYear() ? '' : `.${two(date.getFullYear() % 100)}`

  return `${two(date.getDate())}.${two(date.getMonth() + 1)}${year} ${two(date.getHours())}:${two(date.getMinutes())}`
}

