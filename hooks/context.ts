import type { Hook } from 'claude-code'

export type Api = Parameters<Hook<'tool.call'>>[0]

export const MINUTE = 60_000

export const session = {
  // Set by session.start, which runs again on every reload, in a module started over.
  // Whether it already ran in this module: Claude Code 2.1.334 can fire it twice.
  started: false,
  cwd: '',
  storeKey: '',
  // Where the repository's rule is kept, `rule:` beside `issues:`, and its text once saved.
  ruleKey: '',
  rule: undefined as string | undefined,
  nextId: 1,
  // The repository's `origin`, kept with the list so the Projects tab of another project can name it.
  remote: undefined as string | undefined,
  // Whether this session offers GitHub issues and reads their status.
  github: false,
  // Whether this session offers GitLab issues and reads their state.
  gitlab: false,
  // Whether the last `git grep` found more comments than the Code tab holds.
  todosCut: false,
  // Whether the pane was last drawn in the terminal's fullscreen layout, for feedback from its button.
  paneFullscreen: undefined as boolean | undefined,
}
