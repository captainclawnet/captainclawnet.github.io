# captainclawnet.github.io
The project web page.

## Statistics

`analytics.js` sends explicit events to the game's PostHog project (EU), only on
captainclawnet.github.io and never with Do Not Track, Global Privacy Control or the
Analytics switch turned off (shared with the browser game, also on the privacy page).

| Event | Properties |
| --- | --- |
| `site_page_viewed` | `download_os` on the download page |
| `site_link_clicked` | `link` (`play`, `platform_windows`, `home`, `terms`, `privacy`, `external`...), `new_tab`, `link_target` for external links |
| `site_language_changed` | `from_language`, `to_language` |
| `site_download_started` | `download_os`, `game_version`, `download_file`, `download_trigger` (`auto`, `button`, `again`) |
| `site_ios_source_added` | `game_version`, `source_method` (`sidestore`, `copy`) |

Every event also has `site_page`, `site_language`, `visitor_os` and `is_test` (true with
`?analytics_test=1`). Downloads are counted when they start; the game's own updates are not
counted here. If the site starts collecting anything else, update `privacy.html` and its date.
