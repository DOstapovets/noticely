# Changelog

## [0.31.0](https://github.com/DOstapovets/noticely/compare/v0.30.2...v0.31.0) (2026-12-18)


### Features

* **#69:** the pane scrolls as one list under a fixed row of group counts ([#72](https://github.com/DOstapovets/noticely/issues/72)) ([75dae5f](https://github.com/DOstapovets/noticely/commit/75dae5fcebd4a943ba01865f67d1ecca2193a68e))
* every conversation is told how to use note_issue and resolve_issue ([#74](https://github.com/DOstapovets/noticely/issues/74)) ([a7b01af](https://github.com/DOstapovets/noticely/commit/a7b01af529ebad2f0479e7256edbd672ba314530))

## [0.30.2](https://github.com/DOstapovets/noticely/compare/v0.30.1...v0.30.2) (2026-12-07)


### Bug Fixes

* the ↑ update button shows ↑ Updating… while it installs ([86821ec](https://github.com/DOstapovets/noticely/commit/86821ec412032a325f62373d6fd392451fc2f840))

## [0.30.1](https://github.com/DOstapovets/noticely/compare/v0.30.0...v0.30.1) (2026-12-03)


### Bug Fixes

* **#65:** a second session.start adds no second set of timers, tools or command ([4cc0546](https://github.com/DOstapovets/noticely/commit/4cc05469ea2d169739ab655aa0b2d7d8e25a8f2c))

## [0.30.0](https://github.com/DOstapovets/noticely/compare/v0.29.0...v0.30.0) (2026-12-01)


### Features

* **#54:** need Claude Code 2.1.326 and let it cut a card's detail at three lines ([546ff1f](https://github.com/DOstapovets/noticely/commit/546ff1f39ea5c63f875d38a9377c10664b7b5d99)), closes [#54](https://github.com/DOstapovets/noticely/issues/54)

## [0.29.0](https://github.com/DOstapovets/noticely/compare/v0.28.1...v0.29.0) (2026-12-01)


### Features

* an entry whose pull request merged moves to the Completed tab ([737ba26](https://github.com/DOstapovets/noticely/commit/737ba26a39511041eba4159f78e0da2e4c2bfc17))


### Bug Fixes

* the ↑ toast names the version installed, not the one offered ([23de067](https://github.com/DOstapovets/noticely/commit/23de067bcc3703a782cbbcb91ef13c64b7aa1850))
* the pane offers no version this Claude Code cannot load ([4d277c1](https://github.com/DOstapovets/noticely/commit/4d277c11076f0fe5332c2e27e9a3a2e3b107ce87))
* the pane's update offer follows main while a session runs ([6e8ce4f](https://github.com/DOstapovets/noticely/commit/6e8ce4f32dbb98e46e0c74e651ae7a201db42373))

## [0.28.1](https://github.com/DOstapovets/noticely/compare/v0.28.0...v0.28.1) (2026-11-24)


### Bug Fixes

* entries are numbered N-12, so a #-number is always GitHub's ([901a19b](https://github.com/DOstapovets/noticely/commit/901a19b95b5df88e15bb2f48fb06f4809e5f7f02))

## [0.28.0](https://github.com/DOstapovets/noticely/compare/v0.27.0...v0.28.0) (2026-11-24)


### Features

* the pane offers a newer Noticely version and installs it ([d95d900](https://github.com/DOstapovets/noticely/commit/d95d900251f3f6903484457fb699cc2299274248))


### Bug Fixes

* the answer of note_issue and resolve_issue is colored in the terminal ([d6e4ab4](https://github.com/DOstapovets/noticely/commit/d6e4ab4f76e42d38666e8068a8d901d67ad9eae7))

## [0.27.0](https://github.com/DOstapovets/noticely/compare/v0.26.0...v0.27.0) (2026-11-22)


### Features

* ✦ Analyze on the Code tab has Claude read each comment whole and note its issues ([23188c3](https://github.com/DOstapovets/noticely/commit/23188c3ab7d2670e2ac0a59ce75b8a62854e25b1))
* a card keeps its number beside the title and shows its GitHub links under the detail ([ffd594a](https://github.com/DOstapovets/noticely/commit/ffd594ad1602e4fb203f001d3df55732ae181c03))
* Ask before noting in the settings has note_issue ask the user before each new issue ([75835af](https://github.com/DOstapovets/noticely/commit/75835af3f643caa0ee27a32ce6d2077bb4fe3c18))
* file GitLab issues from the pane and follow their state and merge requests ([bfeff0d](https://github.com/DOstapovets/noticely/commit/bfeff0d73a8969ecc3b21ac836913e9345750fb5))
* Projects and Settings show ← Back in place of the tabs ([14c93b4](https://github.com/DOstapovets/noticely/commit/14c93b40271969e98f47e323cf2df57478f1d93b))
* the answer of note_issue and resolve_issue is green or yellow under its row ([8838a56](https://github.com/DOstapovets/noticely/commit/8838a56ec8d288cc5de819160109344ba4f6e16d))


### Bug Fixes

* open sessions pick up settings changed in another session at the next reload ([ea157c1](https://github.com/DOstapovets/noticely/commit/ea157c1da6aab77112420e9dbc5c793bb9798837))
* the blank row before a card's controls sits above them, not under the GitHub links ([56b68b3](https://github.com/DOstapovets/noticely/commit/56b68b351b155c1285a595b08782e19ee2ee4e14))
* the pane's title drops its count, which the All tab already shows ([2a5100f](https://github.com/DOstapovets/noticely/commit/2a5100faf513f07b2b16506667dc02a743ed7d9e))

## [0.26.0](https://github.com/DOstapovets/noticely/compare/v0.25.0...v0.26.0) (2026-11-21)


### Features

* a card shows its pull request, and GitHub is read in batches within its rate limit ([e215b5e](https://github.com/DOstapovets/noticely/commit/e215b5efbf3c433329d6958cef0e3d7d94c62a60))
* resolved issues stay on a Completed tab for the days chosen in Settings ([5a92f8d](https://github.com/DOstapovets/noticely/commit/5a92f8d188ccdf3b28dab29612966b1122187103))


### Bug Fixes

* the settings state types as Settings, not claude-code's own ([6a7d22c](https://github.com/DOstapovets/noticely/commit/6a7d22c3876c05d0b2fdfc4a102dca9f180234a3))


### Performance Improvements

* reloads redraw only on change, and a long line of code is read once ([9f725b6](https://github.com/DOstapovets/noticely/commit/9f725b6d9e856d69ec6e98a830aee3961f8967f8))

## [0.25.0](https://github.com/DOstapovets/noticely/compare/v0.24.0...v0.25.0) (2026-11-21)


### ⚠ BREAKING CHANGES

* /notifly is now /noticely, the plugin installs as noticely, and the tools are mcp__noticely__note_issue, mcp__noticely__resolve_issue and mcp__noticely__save_issue_rule.
* the code is no longer MIT; copying, modifying or redistributing it needs written permission.
* the plugin installs as notifly (`/plugin install notifly --marketplace DOstapovets/claude-noticed-issues`), the marketplace is named notifly, and the tools are mcp__notifly__note_issue, mcp__notifly__resolve_issue and mcp__notifly__save_issue_rule.
* /issues, /issues clear, /issues setup and /issues feedback are now /notifly, /notifly clear, /notifly setup and /notifly feedback.

### Features

* ⚙ Settings beside Feedback, where the Code tab is switched on as experimental ([9c3b021](https://github.com/DOstapovets/noticely/commit/9c3b021ac6817377144fa0e35560047dbeaaa9e5))
* a card's ⎘ Copy puts the issue on the clipboard to paste into a prompt ([f93431a](https://github.com/DOstapovets/noticely/commit/f93431aa2a165b25519196afbd61bd6d41e2824f))
* note_issue names near duplicates and adds to one with duplicateOf ([5898b60](https://github.com/DOstapovets/noticely/commit/5898b6016cb0db0b71b445ee48e9f25ff5223c78))
* the plugin id is notifly, and its lists come over from noticed-issues ([27bf787](https://github.com/DOstapovets/noticely/commit/27bf7878baa885d1b2dae7fe793a77566f8f0654))
* the plugin is called Noticely, not Notifly ([41d09e6](https://github.com/DOstapovets/noticely/commit/41d09e6e502868634f204eedce6e27afdc7ecf1a))
* the plugin is called Notifly, and /notifly replaces /issues ([512d617](https://github.com/DOstapovets/noticely/commit/512d617a75073851cf7bfefdac491604727d4a49))
* the projects on the Projects tab stand a blank row apart ([2609195](https://github.com/DOstapovets/noticely/commit/2609195ca09e0ff28cf5f7d434ae4f7251c84713))


### Bug Fixes

* ▶ starts no second session for an issue that already has one ([9ef0ec2](https://github.com/DOstapovets/noticely/commit/9ef0ec25e590e05f14dc71b9ea6d72840a83447c))
* a project with no issues left is dim in the Projects list, its name too ([6fa41dd](https://github.com/DOstapovets/noticely/commit/6fa41dd656f87521d478a30100a8a0f18a51aeaf))
* folding the old per-worktree lists keeps the remote and skips damaged entries ([35fcf3b](https://github.com/DOstapovets/noticely/commit/35fcf3bb98a9c2fceceee86a8ac64dec41d5ed6b))
* issues noted at the same moment each get a number of their own, and none is lost ([3e35547](https://github.com/DOstapovets/noticely/commit/3e35547cda0bf90a098fd15de4f0bfd00cd99150))
* on the list of projects the footer stays at the pane's bottom edge ([280aa74](https://github.com/DOstapovets/noticely/commit/280aa74b96f078d3c3fc73f373dc768d1c7677e4))
* the tool hooks match the tools under their new id, mcp__noticely__* ([c118399](https://github.com/DOstapovets/noticely/commit/c1183995fea2ff029d27f2e3a609749e3a36b63c))


### Miscellaneous Chores

* Notifly is proprietary: free to install and use, all other rights reserved ([25b2bfb](https://github.com/DOstapovets/noticely/commit/25b2bfbf984b94d557b04cd1d63405c98252e8b8))

## [0.24.0](https://github.com/DOstapovets/claude-noticed-issues/compare/v0.23.0...v0.24.0) (2026-11-07)


### Features

* a Code tab lists the TODO, FIXME, HACK and XXX comments in the code ([ef806d1](https://github.com/DOstapovets/claude-noticed-issues/commit/ef806d1888b99eeb66eff07b85b17553ab328874))
* Projects and Feedback move to a footer at the pane's bottom edge ([e533dd3](https://github.com/DOstapovets/claude-noticed-issues/commit/e533dd35c8cf08b1eab6fbdd3137bcc1d143c1f3))
* the footer's Projects has an icon, ⧉, and Feedback a space a side ([f10d898](https://github.com/DOstapovets/claude-noticed-issues/commit/f10d8982aec066bab7a21838304cf1c4725af263))


### Bug Fixes

* the Code tab skips a TODO or FIXME inside a string's quotes ([95f0c9e](https://github.com/DOstapovets/claude-noticed-issues/commit/95f0c9effe555ce0882eb04b243b3eb18ce414b0))

## [0.23.0](https://github.com/DOstapovets/claude-noticed-issues/compare/v0.22.0...v0.23.0) (2026-11-06)


### Features

* a first session in a repository offers to analyze it and write when to note an issue there ([02f5f9a](https://github.com/DOstapovets/claude-noticed-issues/commit/02f5f9a0856d58398c40e7a4098c40a697001c53))

## [0.22.0](https://github.com/DOstapovets/claude-noticed-issues/compare/v0.21.0...v0.22.0) (2026-11-06)


### Features

* a Projects tab lists the other projects with a list and opens one read only ([90f73f4](https://github.com/DOstapovets/claude-noticed-issues/commit/90f73f4a6e8760e772108114d89d1605ebd84032))
* in VS Code each project on the Projects tab is a card with its name as a dim chip ([6d0c80b](https://github.com/DOstapovets/claude-noticed-issues/commit/6d0c80bdb28c0f5d68b944a881aee6afab8d4a5c))
* the Projects tab lists this project first, marked as this project ([c5e8b88](https://github.com/DOstapovets/claude-noticed-issues/commit/c5e8b8864cf3f53c19e17da023ae8f71850c757e))
* the Projects tab stands at the right of the tabs' row, without a count, in a secondary color ([4f70459](https://github.com/DOstapovets/claude-noticed-issues/commit/4f70459f40b27a1271fc9e7566c662a936d68c33))


### Bug Fixes

* a card's detail is cut to three lines however its words wrap ([a289364](https://github.com/DOstapovets/claude-noticed-issues/commit/a2893642cbcd2079dddd54a656629018688f83a5))

## [0.21.0](https://github.com/DOstapovets/claude-noticed-issues/compare/v0.20.0...v0.21.0) (2026-11-06)


### Features

* Feedback tells its session where it was started from ([44a7176](https://github.com/DOstapovets/claude-noticed-issues/commit/44a7176b96c7d8086f8598e48774411282d51fb2))
* the pane fits VS Code, where groups flow, the pane scrolls and the arrows show ([83f5e38](https://github.com/DOstapovets/claude-noticed-issues/commit/83f5e384dd4b19676bf3aa55f6c08a16b06d1ee6))


### Bug Fixes

* ▶ stays guarded until the started session's id is saved ([d227a36](https://github.com/DOstapovets/claude-noticed-issues/commit/d227a36677324a3688b7c3564e7afe53f5d36d8a))
* a change from another session is no longer lost or its id reused ([4fae2cf](https://github.com/DOstapovets/claude-noticed-issues/commit/4fae2cf1ca43c1f3ea5fc2ddd025a5f5e4cb0db8))
* a second press of ▶ does not start a second session ([a83ce2c](https://github.com/DOstapovets/claude-noticed-issues/commit/a83ce2c5562df80e37b947ba939f937500515244))
* a very long note is cut so it cannot fill the store ([d93fb1d](https://github.com/DOstapovets/claude-noticed-issues/commit/d93fb1d1ff8376a8755e93637739490926ad0337))
* an odd answer from gh no longer stops GitHub statuses updating ([86336bd](https://github.com/DOstapovets/claude-noticed-issues/commit/86336bd37915fbe8c58c5dcff8196cb7f4008fb3))
