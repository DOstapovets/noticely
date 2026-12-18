import { atom, read, update } from 'claude-code'
import type { Frozen, MatchedEvent, RenderSurface } from 'claude-code'

import type { Issue, Priority, Project, Settings, Tab } from '../types'
import { session } from './context'
import type { Api } from './context'
import { createGithubIssue } from './github'
import { createGitlabIssue } from './gitlab'
import { age, DETAIL_LINES, groupIssues, issueLink, LINK_GAP, PRIORITIES, projectName, pullLink, rank } from './layout'
import type { CardKind } from './layout'
import { startAnalysis, startFeedback, startSession, whereRun } from './sessions'
import { change, KEEP_DAYS, loadProjects, setKeepDays, toggleConfirm, toggleGroup } from './store'
import { listTodo, scanTodos, startTodoSession, TAG_LABELS, todoIssues, toggleTodos } from './todos'
import { installUpdate } from './update'

// The engine's scan reads a `$.state` value only from a const of the file that
// reads or writes it, so this module names the atoms it uses; types/index.d.ts
// declares them once.
const issues = atom({ plugin: 'noticely', key: 'issues' } as const, [])
// This project's resolved issues, kept for the Completed tab.
const completed = atom({ plugin: 'noticely', key: 'completed' } as const, [])
// The priority groups folded in the pane, the same in every project.
const collapsed = atom({ plugin: 'noticely', key: 'collapsed' } as const, [])
// The pane's tab, for this session only.
const tab = atom({ plugin: 'noticely', key: 'tab' } as const, 'all')
// Every other project's list, and the one open on the Projects tab, for this session only.
const projects = atom({ plugin: 'noticely', key: 'projects' } as const, [])
const project = atom({ plugin: 'noticely', key: 'project' } as const, null)
// The card whose ✕ asks to confirm, for this session only.
const deleting = atom({ plugin: 'noticely', key: 'deleting' } as const, null)
// The time the cards' ages are told from, moved on once a minute.
const minute = atom({ plugin: 'noticely', key: 'minute' } as const, 0)
// The comments in the code, as the last `git grep` found them.
const todos = atom({ plugin: 'noticely', key: 'todos' } as const, [])
// The settings, the same in every project.
const settings = atom({ plugin: 'noticely', key: 'settings' } as const, {})
// The newer Noticely version on main, if any, for this session only.
const latest = atom({ plugin: 'noticely', key: 'latest' } as const, null)
// Whether ↑ is installing it now.
const installing = atom({ plugin: 'noticely', key: 'installing' } as const, false)

// What takes `$` here is a function declaration: past an import the scan
// follows `$` into nothing else.

// The pane's `ui.render` event, as the hook in register.tsx receives it.
type PaneRender = Frozen<MatchedEvent<'ui.render', { component: 'Pane'; requestId: string }>>

// The groups' colors in VS Code: its webview draws `warning` in the menus' grey and
// knows no `remember`, so the theme's terminal colors stand in. Any `#rrggbb` or
// `rgb(…)` is drawn too.
const VSCODE_COLORS: Record<Priority, string> = { high: 'red', medium: 'yellow', low: 'blue' }

// VS Code's spacing, in lines down and characters across, a fraction allowed: the
// terminal's whole rows are counted for its layout and stay as they are.
const VSCODE_SPACE = {
  // Between one group and the next, on top of the last card's own margin.
  betweenGroups: 0.5,
  // Between a group's heading and its first card.
  belowHeading: 0.5,
  // Cards stand in from the heading's dot, under its name.
  cardIndent: 2,
  // Between one card and the next.
  betweenCards: 0.75,
}

// -1 raises it a step, 1 lowers it; at either end it stays.
async function shiftPriority($: Api, id: number, step: -1 | 1) {
  await change($, list =>
    list.map(i => {
      const to = PRIORITIES[rank(i) + step]
      return i.id === id && to ? { ...i, priority: to.value } : i
    }),
  )
}

// What the pane lists: every issue, this session's on its tab, offered only
// while this session has noted something, the resolved ones still kept on theirs,
// or on the Projects tab, offered while another project has a list, the issues of
// the project open there. The settings
// list none, and show ← Back, which leads to every issue.
export async function view($: Api) {
  const list = await read($, issues)
  const done = await read($, completed)
  const others = await read($, projects)
  const sessionId = await $.session.id()
  const mine = list.filter(issue => issue.noticedIn === sessionId)
  const found = await read($, todos)
  const chosen = await read($, tab)
  const current: Tab =
    (chosen === 'session' && mine.length === 0) ||
    (chosen === 'completed' && done.length === 0) ||
    (chosen === 'code' && found.length === 0) ||
    (chosen === 'projects' && others.length === 0)
      ? 'all'
      : chosen
  const root = await read($, project)
  const opened = current === 'projects' ? others.find(p => p.root === root) : undefined
  const shown =
    current === 'session'
      ? mine
      : current === 'completed'
        ? done
        : current === 'code'
          ? todoIssues(found)
          : current === 'projects'
            ? (opened?.items ?? [])
            : current === 'settings'
              ? []
              : list
  const kind: CardKind = opened ? 'readOnly' : current === 'completed' ? 'done' : current === 'code' ? 'code' : 'own'

  // The settings and the list of projects show ← Back in the tabs' place; another project open shows ← Projects instead.
  const isApart = current === 'settings' || current === 'projects'
  const hasTabs = isApart ? !opened : mine.length > 0 || done.length > 0 || found.length > 0

  return { list, mine, done, others, todos: found, hasTabs, current, opened, shown, kind }
}

// The pane's id, the `requestId` register.tsx draws it under, for `$.ui.scroll`.
const PANE_ID = 'noticely'

// Scrolling is a nicety: where nothing scrolls (no surface, the test kit, a build without
// `$.ui.scroll`) the press still lands.
async function scrollTo($: Api, args: Parameters<Api['ui']['scroll']>[0]) {
  try {
    await $.ui.scroll(args)
  } catch {
    // Nothing to scroll.
  }
}

// Each tab, and each project opened on the Projects tab, starts at the top of its groups.
async function chooseTab($: Api, value: Tab) {
  if (value === 'code') {
    await scanTodos($)
  }
  if (value === 'projects') {
    await loadProjects($)
    await update($, project, () => null)
  }
  await update($, tab, () => value)
  await scrollTo($, { in: PANE_ID, to: 'start' })
}

async function openProject($: Api, root: string | null) {
  await update($, project, () => root)
  await scrollTo($, { in: PANE_ID, to: 'start' })
}

// The jump row's press: a folded group opens, then the list scrolls to its heading.
async function jumpTo($: Api, priority: Priority, surface: RenderSurface) {
  if ((await read($, collapsed)).includes(priority)) await toggleGroup($, priority)
  // The terminal scrolls the list Box to the group's Box; there the heading's Button would
  // scroll the whole pane, tabs and all. Elsewhere the surface finds a pressable element
  // by its key, not a Box, so the Button it is.
  const key = surface === 'terminal' ? `priority-${priority}` : `group-${priority}`
  await scrollTo($, { in: PANE_ID, to: { key }, block: 'start' })
}

// Off the terminal, a card's padding above and below and the room between its
// lines, in lines; VS Code draws a fraction of one.
const CARD_PADDING_Y = 0.5
const CARD_ROW_GAP = 0.3

// The days the settings offer to keep resolved issues for; 0 removes them at once.
const KEEP_CHOICES = [0, 1, 7, 30]

async function remove($: Api, id: number) {
  await change($, list => list.filter(i => i.id !== id))
}

async function confirmRemove($: Api, id: number) {
  await update($, deleting, () => null)
  await remove($, id)
}

// The issue as text to paste into a prompt: its number and title, where, and the detail whole.
async function copyIssue($: Api, issue: Issue, surface: RenderSurface) {
  const text = [`N-${issue.id} ${issue.title}`, issue.file && `Where: ${issue.file}`, issue.detail && `\n${issue.detail}`]
    .filter(Boolean)
    .join('\n')
  const copied = await $.ui.copy({ text, surface })
  await $.ui.toast(copied.isCopied ? `⎘ N-${issue.id} copied: paste it into the prompt` : `Could not copy N-${issue.id}: ${copied.reason}`)
}

export async function renderPane($: Api, e: PaneRender) {
  const { Box, Text, Button, Link } = $.ui.resolve(e)
  const list = await read($, issues)

  // Only the terminal draws a row as one cell high, so only there are the rows
  // worked out: a graphical surface draws borders, buttons and wrapped text at
  // heights of its own, and a fixed height leaves gaps or cuts cards off.
  const fitsRows = e.surface === 'terminal'
  if (fitsRows) session.paneFullscreen = e.viewport?.isFullscreen
  // VS Code's webview draws no `hover` (a Box drawn `display: "none"` stays hidden)
  // and a phone has no pointer, so there what a hover reveals is always shown.
  const hovers = e.surface !== 'vscode' && e.surface !== 'mobile'
  // VS Code draws a Button's children as plain text in its filled look, so the arrows
  // lose their groups' colors: there they are dim, below the card's own actions.
  const colorlessButtons = e.surface === 'vscode'
  const space = e.surface === 'vscode' ? VSCODE_SPACE : undefined
  const quietArrows = colorlessButtons ? { dimColor: true } : {}
  const now = await read($, minute)
  // The session tab is offered only while this session has noted something, the
  // Projects tab while another project has a list; there a project's cards are read only.
  const { mine, done, others, todos: found, hasTabs, current, opened, shown, kind } = await view($)
  const readOnly = opened !== undefined || kind === 'done'
  const confirming = kind === 'own' ? await read($, deleting) : null

  // The card's top right corner: when it was noted, and a red ✕, which asks once before it deletes.
  // VS Code draws its Buttons as framed chips, which a space does not part from the
  // text beside them: there the corner's parts are a character apart.
  const cornerRow = space ? { columnGap: 1, alignItems: 'center' as const } : {}
  const corner = (issue: Issue) =>
    kind === 'done' ? (
      <Box flexShrink={0} marginLeft={1}>
        <Text color="success">✓ </Text>
        <Text dimColor>{age(issue.resolvedAt ?? issue.createdAt, now)}</Text>
      </Box>
    ) : readOnly ? (
      <Box flexShrink={0} marginLeft={1}>
        <Text dimColor>{age(issue.createdAt, now)}</Text>
      </Box>
    ) : confirming === issue.id ? (
      <Box flexShrink={0} marginLeft={1} {...cornerRow}>
        <Text color="error">Delete?</Text>
        <Button key={`confirm-delete-${issue.id}`} plain onPress={() => confirmRemove($, issue.id)}>
          <Text color="error" bold>
            {' ✓ '}
          </Text>
        </Button>
        <Button key={`cancel-delete-${issue.id}`} plain dimColor label=" ↩ " onPress={() => update($, deleting, () => null)} />
      </Box>
    ) : (
      <Box flexShrink={0} marginLeft={1} {...cornerRow}>
        <Text dimColor>
          {age(issue.createdAt, now)}
          {space ? '' : ' '}
        </Text>
        <Button key={`delete-${issue.id}`} plain onPress={() => update($, deleting, () => issue.id)}>
          <Text color="error" bold>
            {' ✕ '}
          </Text>
        </Button>
      </Box>
    )

  const card = (issue: Issue) => (
    <Box
      key={`issue-${issue.id}`}
      flexDirection="column"
      marginBottom={space?.betweenCards ?? 1}
      {...(space ? { marginLeft: space.cardIndent } : {})}
      paddingX={1}
      // Air inside the card where a surface draws part of a line: the terminal's rows are whole and counted.
      {...(fitsRows ? {} : { paddingY: CARD_PADDING_Y, rowGap: CARD_ROW_GAP })}
      flexShrink={0}
      borderStyle="round"
      borderDimColor
      hover={{ borderColor: 'claude', borderDimColor: false }}
    >
      {/* VS Code wraps a row by default: kept on one line there, a long title wraps
          inside its own column and the age and ✕ stay in the top right corner. */}
      <Box justifyContent="space-between" {...(space ? { flexWrap: 'nowrap' as const, alignItems: 'flex-start' as const } : {})}>
        <Box key={`head-${issue.id}`} flexGrow={1} flexShrink={1}>
          <Text wrap="wrap">
            <Text color="claude" bold>
              N-{issue.id}
            </Text>{' '}
            <Text bold>{issue.title}</Text>
          </Text>
        </Box>
        {corner(issue)}
      </Box>
      {/* A blank row between the heading and what was noted under it. */}
      {issue.file && (
        <Box marginTop={1}>
          <Text dimColor wrap="truncate-middle">
            {issue.file}
          </Text>
        </Box>
      )}
      {issue.detail && (
        <Box marginTop={issue.file ? 0 : 1}>
          <Text dimColor wrap="wrap" maxLines={DETAIL_LINES}>
            {issue.detail}
          </Text>
        </Box>
      )}
      {/* The GitHub or GitLab issue and its pull request on one line, a line each where they do not fit. */}
      {(issue.githubUrl || issue.gitlabUrl || issue.pull) && (
        <Box key={`links-${issue.id}`} marginTop={1} flexWrap="wrap" columnGap={LINK_GAP}>
          {issue.githubUrl && (
            <Box flexShrink={0}>
              <Link href={issue.githubUrl} label={issueLink(issue.githubUrl).label} />
              {issue.github && <Text color="success">{issueLink(issue.githubUrl, issue.github).status}</Text>}
            </Box>
          )}
          {issue.gitlabUrl && (
            <Box key={`gitlab-link-${issue.id}`} flexShrink={0}>
              <Link href={issue.gitlabUrl} label={issueLink(issue.gitlabUrl).label} />
              {issue.gitlab && <Text color="success">{issueLink(issue.gitlabUrl, issue.gitlab).status}</Text>}
            </Box>
          )}
          {issue.pull && (
            <Box key={`pull-${issue.id}`} flexShrink={0}>
              <Link href={issue.pull.url} label={pullLink(issue.pull).label} />
              <Text
                {...(issue.pull.state === 'MERGED'
                  ? { color: 'cyan' }
                  : issue.pull.state === 'OPEN' && !issue.pull.isDraft
                    ? { color: 'success' }
                    : { dimColor: true })}
              >
                {pullLink(issue.pull).status}
              </Text>
            </Box>
          )}
        </Box>
      )}
      {!readOnly && (
        <Box justifyContent="space-between" marginTop={1}>
          <Box gap={2}>
            {issue.sessionId ? (
              <Text color="cyan">▶ {issue.sessionId}</Text>
            ) : (
              <Button
                key={`session-${issue.id}`}
                label="▶ New session"
                variant="primary"
                onPress={() => startSession($, issue.id)}
              />
            )}
            {session.github && !issue.githubUrl && (
              <Button
                key={`github-${issue.id}`}
                label="↗ GitHub issue"
                onPress={() => createGithubIssue($, issue.id)}
              />
            )}
            {session.gitlab && !issue.gitlabUrl && (
              <Button
                key={`gitlab-${issue.id}`}
                label="↗ GitLab issue"
                onPress={() => createGitlabIssue($, issue.id)}
              />
            )}
            <Button key={`copy-${issue.id}`} label="⎘ Copy" onPress={press => copyIssue($, issue, press.surface)} />
          </Box>
          {/* At the right edge, shown while the pointer is over the card: each arrow in the
              color of the group it moves the issue to, padded with a space a side so it is
              easier to hit. Hidden, it keeps no room, and shown it takes none from the row.
              Where no hover is drawn, always shown. */}
          <Box gap={2} {...(hovers ? { display: 'none' as const, hover: { display: 'flex' as const } } : {})}>
            {rank(issue) > 0 && (
              <Button key={`raise-${issue.id}`} plain {...quietArrows} onPress={() => shiftPriority($, issue.id, -1)}>
                <Text color={PRIORITIES[rank(issue) - 1]!.color} bold>
                  {' ▲ '}
                </Text>
              </Button>
            )}
            {rank(issue) < PRIORITIES.length - 1 && (
              <Button key={`lower-${issue.id}`} plain {...quietArrows} onPress={() => shiftPriority($, issue.id, 1)}>
                <Text color={PRIORITIES[rank(issue) + 1]!.color} bold>
                  {' ▼ '}
                </Text>
              </Button>
            )}
          </Box>
        </Box>
      )}
    </Box>
  )

  // The current tab is filled with its color, the accent's unless said, the other drawn in it on the
  // pane's background. VS Code fills every Button alike: there the current tab keeps the fill and the other is dim.
  const tabButton = (value: Tab, label: string, color: 'claude' | 'subtle' = 'claude') =>
    colorlessButtons ? (
      <Button
        key={`tab-${value}`}
        plain
        label={label}
        {...(current === value ? {} : { dimColor: true })}
        onPress={() => chooseTab($, value)}
      />
    ) : (
      <Button key={`tab-${value}`} plain onPress={() => chooseTab($, value)}>
        {current === value ? (
          <Text backgroundColor={color} color="inverseText" bold>
            {` ${label} `}
          </Text>
        ) : (
          <Text color={color}>{` ${label} `}</Text>
        )}
      </Button>
    )

  // The pane's own title, which VS Code already draws above it.
  const titled = e.surface === 'vscode'
  // A space a side, as the tabs have; VS Code's chip has room of its own.
  const feedback = (
    <Button
      key="feedback"
      plain
      dimColor
      label={colorlessButtons ? '✎ Feedback' : ' ✎ Feedback '}
      onPress={press => startFeedback($, whereRun(press.surface, press.surface === 'terminal' ? session.paneFullscreen : undefined))}
    />
  )
  const tabs = (
    <Box gap={1}>
      {mine.length > 0 && tabButton('session', `This session ${mine.length}`)}
      {tabButton('all', `All ${list.length}`)}
      {done.length > 0 && tabButton('completed', `✓ Completed ${done.length}`)}
      {found.length > 0 && tabButton('code', `Code ${found.length}${session.todosCut ? '+' : ''}`)}
    </Box>
  )
  // A comment in the code is on the list by its place or by its title.
  const listedAs = (issue: Issue) =>
    list.find(i => i.file === issue.file || i.title.toLowerCase() === issue.title.toLowerCase())
  const codeCards = todoIssues(found)
  const unlisted = found.filter((_, i) => !listedAs(codeCards[i]!))
  // On the Code tab: a session that reads the comments not yet on the list whole and notes their issues.
  const analyze = colorlessButtons ? (
    <Button key="analyze" plain label="✦ Analyze" onPress={() => startAnalysis($, unlisted)} />
  ) : (
    <Button key="analyze" plain onPress={() => startAnalysis($, unlisted)}>
      <Text color="claude">{' ✦ Analyze '}</Text>
    </Button>
  )
  // A newer version of the plugin, which a press installs: the label stays short, so the footer keeps to one row.
  // While it installs, a label in its place says so: the update takes a minute or two.
  const newest = await read($, latest)
  const upgrade =
    newest &&
    ((await read($, installing)) ? (
      <Text dimColor>{' ↑ Updating… '}</Text>
    ) : colorlessButtons ? (
      <Button key="update" plain label={`↑ ${newest}`} onPress={() => installUpdate($)} />
    ) : (
      <Button key="update" plain onPress={() => installUpdate($)}>
        <Text color="claude">{` ↑ ${newest} `}</Text>
      </Button>
    ))
  // Below the groups: Projects, which leads away from this project's list, in a secondary color,
  // Analyze on the Code tab, and the update, Settings and Feedback, about the plugin itself, at the right.
  const footer = (
    <Box key="footer" justifyContent="space-between" marginTop={1} flexShrink={0}>
      <Box gap={1}>
        {others.length > 0 && tabButton('projects', '⧉ Projects', 'subtle')}
        {current === 'code' && unlisted.length > 0 && analyze}
      </Box>
      <Box gap={1}>
        {upgrade}
        {tabButton('settings', '⚙ Settings', 'subtle')}
        {feedback}
      </Box>
    </Box>
  )

  // The settings, in place of the groups: how long resolved issues are kept, one choice of a row,
  // then the experimental ones, each a switch with what it does below.
  const chosen: Settings = await read($, settings)
  const { todos: todosOn, confirm: confirmOn, keepDays = KEEP_DAYS } = chosen
  const settingsView = current === 'settings' && (
    <Box key="settings" flexDirection="column" flexShrink={0}>
      <Text bold>Completed</Text>
      <Box gap={2}>
        {KEEP_CHOICES.map(days => (
          <Button
            key={`setting-keep-${days}`}
            plain
            label={`${keepDays === days ? '(•)' : '( )'} ${days === 0 ? 'Off' : days === 1 ? '1 day' : `${days} days`}`}
            onPress={() => setKeepDays($, days)}
          />
        ))}
      </Box>
      <Text dimColor wrap="wrap">
        How long a resolved issue, or one closed on GitHub or GitLab, stays on the Completed tab.
      </Text>
      <Box marginTop={1}>
        <Button key="setting-confirm" plain label={`${confirmOn ? '[✓]' : '[ ]'} Ask before noting`} onPress={() => toggleConfirm($)} />
      </Box>
      <Text dimColor wrap="wrap">
        Claude asks you before each new issue goes on the list; Skip leaves it off.
      </Text>
      <Box marginTop={1}>
        <Text bold>Experimental</Text>
      </Box>
      <Text dimColor wrap="wrap">
        May change or go away in a later version.
      </Text>
      <Box marginTop={1}>
        <Button key="setting-todos" plain label={`${todosOn ? '[✓]' : '[ ]'} Code tab`} onPress={() => toggleTodos($)} />
      </Box>
      <Text dimColor wrap="wrap">
        TODO, FIXME, HACK and XXX comments in the code, found with git grep, to put on the list or start a session for.
      </Text>
    </Box>
  )

  // One row per project: its name and directory, then how many issues of each
  // priority it has, in their groups' colors, and when its list last changed.
  // A project with none is dim and comes last. This project heads the list, in
  // the accent color and marked as such; pressing it leads back to its own list.
  const pressProject = (p: Project, isCurrent: boolean) => () =>
    isCurrent ? chooseTab($, 'all') : openProject($, p.root)
  const projectSide = (p: Project, isCurrent: boolean) => (
    <Box flexShrink={0} marginLeft={1} gap={1} {...(space ? { alignItems: 'center' as const } : {})}>
      {p.items.length === 0 ? (
        <Text dimColor>no issues</Text>
      ) : (
        PRIORITIES.map((priority, i) => {
          const n = p.items.filter(issue => rank(issue) === i).length
          const color = colorlessButtons ? VSCODE_COLORS[priority.value] : priority.color
          return (
            n > 0 && (
              <Text key={`count-${p.root}-${priority.value}`} color={color}>
                ● {n}
              </Text>
            )
          )
        })
      )}
      {isCurrent ? (
        <Text color="claude">this project</Text>
      ) : (
        p.updatedAt !== undefined && <Text dimColor>{age(p.updatedAt, now)}</Text>
      )}
    </Box>
  )
  const projectRow = (p: Project, isCurrent = false) => {
    const empty = p.items.length === 0

    // VS Code draws a Button as a filled chip around all it holds: there a project is
    // a card like an issue's, its name a dim chip, its directory on a line below.
    if (space) {
      return (
        <Box
          key={`project-${p.root}`}
          flexDirection="column"
          marginBottom={space.betweenCards}
          paddingX={1}
          paddingY={CARD_PADDING_Y}
          rowGap={CARD_ROW_GAP}
          flexShrink={0}
          borderStyle="round"
          borderDimColor
          hover={{ borderColor: 'claude', borderDimColor: false }}
        >
          <Box justifyContent="space-between" alignItems="center" flexWrap="nowrap">
            <Button
              key={`open-${p.root}`}
              plain
              dimColor
              label={projectName(p.root, p.remote)}
              onPress={pressProject(p, isCurrent)}
            />
            {projectSide(p, isCurrent)}
          </Box>
          <Text dimColor wrap="truncate-middle">
            {p.root}
          </Text>
        </Box>
      )
    }

    return (
      // A blank row below each in the terminal, half a line where a surface draws part of one.
      <Box key={`project-${p.root}`} justifyContent="space-between" marginBottom={fitsRows ? 1 : CARD_PADDING_Y} flexShrink={0}>
        <Box flexGrow={1} flexShrink={1}>
          <Button key={`open-${p.root}`} plain onPress={pressProject(p, isCurrent)}>
            <Text wrap="truncate-end">
              {/* Dim on the name itself: a dim Text around it does not reach the name's own. */}
              <Text
                bold={!empty || isCurrent}
                {...(isCurrent ? { color: 'claude' as const } : empty ? { dimColor: true } : {})}
              >
                {projectName(p.root, p.remote)}
              </Text>{' '}
              <Text dimColor>{p.root}</Text>
            </Text>
          </Button>
        </Box>
        {projectSide(p, isCurrent)}
      </Box>
    )
  }

  // Above another project's groups: the way back to every project, then which one this is.
  // In VS Code the way back is a dim chip, like Feedback, not a filled one.
  const back = opened && (
    <Box key="project-head" marginBottom={1} gap={1} {...(space ? { alignItems: 'center' as const } : {})}>
      <Box flexShrink={0}>
        <Button
          key="projects-back"
          plain
          {...(colorlessButtons ? { dimColor: true } : {})}
          label="← Projects"
          onPress={() => openProject($, null)}
        />
      </Box>
      <Box flexShrink={0}>
        <Text bold>{projectName(opened.root, opened.remote)}</Text>
      </Box>
      <Text dimColor wrap="truncate-middle">
        {opened.root}
      </Text>
    </Box>
  )
  const listsProjects = current === 'projects' && !opened

  const groups = groupIssues(shown, await read($, collapsed))
  // On the Code tab a group is headed by its tags.
  const labelOf = (priority: (typeof PRIORITIES)[number]) => (kind === 'code' ? TAG_LABELS[priority.value] : priority.label)

  // A comment in the code: its text, where it is, and a session for it or a place on the list.
  // Once on the list, by its place or its title, it says so.
  const todoCard = (issue: Issue) => {
    const todo = found[issue.id - 1]!
    const listed = listedAs(issue)

    return (
      <Box
        key={`todo-${issue.id}`}
        flexDirection="column"
        marginBottom={space?.betweenCards ?? 1}
        {...(space ? { marginLeft: space.cardIndent } : {})}
        paddingX={1}
        {...(fitsRows ? {} : { paddingY: CARD_PADDING_Y, rowGap: CARD_ROW_GAP })}
        flexShrink={0}
        borderStyle="round"
        borderDimColor
        hover={{ borderColor: 'claude', borderDimColor: false }}
      >
        <Box key={`head-todo-${issue.id}`}>
          <Text bold wrap="wrap">
            {issue.title}
          </Text>
        </Box>
        <Text dimColor wrap="truncate-middle">
          {issue.file}
        </Text>
        <Box gap={2}>
          {listed?.sessionId && <Text color="cyan">▶ {listed.sessionId}</Text>}
          {listed && <Text dimColor>on the list N-{listed.id}</Text>}
          {!listed && (
            <Button key={`todo-session-${issue.id}`} label="▶ New session" variant="primary" onPress={() => startTodoSession($, todo)} />
          )}
          {!listed && <Button key={`todo-list-${issue.id}`} label="→ List" onPress={() => listTodo($, todo)} />}
        </Box>
      </Box>
    )
  }

  const group = ({ priority: shownAs, items, isOpen }: (typeof groups)[number], index: number) => {
    const priority = { ...shownAs, label: labelOf(shownAs) }

    return (
      <Box
        key={`priority-${priority.value}`}
        flexDirection="column"
        marginTop={index > 0 ? (space?.betweenGroups ?? 1) : 0}
        flexShrink={0}
      >
        <Box
          flexDirection="row"
          flexShrink={0}
          {...(colorlessButtons ? { alignItems: 'center' as const } : {})}
          {...(space && isOpen ? { marginBottom: space.belowHeading } : {})}
        >
          {/* VS Code draws no color inside a Button, and Text cannot be pressed: the
              group's color is a dot beside its name, which is a dim, unfilled Button.
              Both sit directly in this row, no fragment between. */}
          {colorlessButtons && <Text color={VSCODE_COLORS[priority.value]}>● </Text>}
          {colorlessButtons ? (
            <Button
              key={`group-${priority.value}`}
              plain
              dimColor
              label={`${isOpen ? '▾' : '▸'} ${priority.label} ${items.length}`}
              onPress={() => toggleGroup($, priority.value)}
            />
          ) : (
            <Button key={`group-${priority.value}`} plain onPress={() => toggleGroup($, priority.value)}>
              <Text color={priority.color} bold>
                {isOpen ? '▾' : '▸'} {priority.label} {items.length}
              </Text>
            </Button>
          )}
        </Box>
        {isOpen && items.map(kind === 'code' ? todoCard : card)}
      </Box>
    )
  }

  // Above the list, which scrolls under it: a count for each group, two or more, that jumps to it.
  // In VS Code the color is a dot beside a dim Button, as on the headings.
  const jumps = groups.length > 1 && (
    <Box key="jumps" marginBottom={1} gap={2} flexShrink={0} {...(colorlessButtons ? { alignItems: 'center' as const } : {})}>
      {groups.map(({ priority, items }) =>
        colorlessButtons ? (
          <Box key={`jump-row-${priority.value}`} alignItems="center">
            <Text color={VSCODE_COLORS[priority.value]}>● </Text>
            <Button
              key={`jump-${priority.value}`}
              plain
              dimColor
              label={`${labelOf(priority)} ${items.length}`}
              onPress={press => jumpTo($, priority.value, press.surface)}
            />
          </Box>
        ) : (
          <Button key={`jump-${priority.value}`} plain onPress={press => jumpTo($, priority.value, press.surface)}>
            <Text color={priority.color}>
              ● {labelOf(priority)} {items.length}
            </Text>
          </Button>
        ),
      )}
    </Box>
  )

  return (
    // Only the list scrolls: on the terminal the title, the tabs, the jump row and the footer stay put
    // around it. Elsewhere the engine scrolls the whole pane.
    <Box flexDirection="column">
      {/* VS Code heads the pane with its title already. */}
      {!titled && (
        <Box marginBottom={1}>
          <Text bold>Noticely</Text>
        </Box>
      )}
      {hasTabs && (
        <Box marginBottom={1}>
          {current === 'settings' || current === 'projects' ? (
            <Button
              key="tab-back"
              plain
              {...(colorlessButtons ? { dimColor: true } : {})}
              label="← Back"
              onPress={() => chooseTab($, 'all')}
            />
          ) : (
            tabs
          )}
        </Box>
      )}
      {back}
      {jumps}
      {/* The scrollbar shows on hover in the right padding. */}
      <Box key="list" flexDirection="column" overflowY="scroll" {...(fitsRows ? { paddingRight: 3 } : {})}>
        {(current === 'all' || current === 'session') && list.length === 0 && <Text dimColor>Nothing noticed in this project.</Text>}
        {listsProjects &&
          projectRow(
            { root: session.storeKey.slice('issues:'.length), ...(session.remote ? { remote: session.remote } : {}), items: list },
            true,
          )}
        {listsProjects && others.map(p => projectRow(p))}
        {settingsView}
        {/* A folded group keeps its place in the priority order. */}
        {groups.map(group)}
      </Box>
      {footer}
    </Box>
  )
}
