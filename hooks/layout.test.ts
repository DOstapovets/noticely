import { expect, test } from 'claude-code/testing'

import type { Issue, Priority } from '../types'
import { MINUTE } from './context'
import { age, groupIssues, projectName } from './layout'

// Local time, as `age` reads it.
const NOW = new Date(2026, 10, 6, 12, 0).getTime()

const issue = (fields: Partial<Issue> = {}): Issue => ({ id: 1, title: 'Short', createdAt: NOW, ...fields })

test('age: how long ago within a day, then the date, the year when it is not this one', () => {
  expect(age(NOW, NOW)).toBe('just now')
  expect(age(NOW - MINUTE + 1, NOW)).toBe('just now')
  expect(age(NOW - 5 * MINUTE, NOW)).toBe('5m ago')
  expect(age(NOW - 59 * MINUTE, NOW)).toBe('59m ago')
  expect(age(NOW - 60 * MINUTE, NOW)).toBe('1h ago')
  expect(age(NOW - (24 * 60 - 1) * MINUTE, NOW)).toBe('23h ago')
  expect(age(new Date(2026, 2, 5, 9, 7).getTime(), NOW)).toBe('05.03 09:07')
  expect(age(new Date(2025, 11, 31, 23, 5).getTime(), NOW)).toBe('31.12.25 23:05')
  // Within a day across New Year is still hours.
  expect(age(new Date(2025, 11, 31, 23, 0).getTime(), new Date(2026, 0, 1, 1, 0).getTime())).toBe('2h ago')
})

test('groups go highest first, each newest first, and a group with no issue is left out', () => {
  const shown = [
    issue({ id: 1, priority: 'low', createdAt: NOW - 2 * MINUTE }),
    issue({ id: 2, priority: 'high' }),
    issue({ id: 3, priority: 'low', createdAt: NOW - MINUTE }),
  ]
  const groups = groupIssues(shown, ['low'] as Priority[])
  expect(groups.map(g => [g.priority.value, g.isOpen, g.items.map(i => i.id)])).toEqual([
    ['high', true, [2]],
    ['low', false, [3, 1]],
  ])
})

test('a project is named owner/repo from its remote, else after its directory', () => {
  expect(projectName('/w/r', 'git@github.com:o/r.git')).toBe('o/r')
  expect(projectName('/w/r', 'https://gitlab.example.com/group/sub/r')).toBe('sub/r')
  expect(projectName('/Users/me/scratch')).toBe('scratch')
  expect(projectName('/')).toBe('/')
})
