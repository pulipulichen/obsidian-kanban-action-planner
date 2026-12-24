# WBS note opening and date shortcuts (fork issues #13 and #14)

- Persist the vault-wide navigation preference, defaulting to a new tab for missing preferences (issue #17).
- Respect explicit new-tab commands and modifiers; retain the fallback notice.
- Stage local relative dates in the WBS date prompt without writing until Set.
- Cover the navigation modes and failure paths with regression tests.
- Validate through the release gate and check the three BRAT assets; live desktop/mobile interaction remains a manual check if no vault is available.
- Follow-up: #15 switches the tree rename shortcut to Space, preserving the button activation behavior; #16 fixes branch/leaf slot dimensions despite host button CSS.
- Repair the CI audit failure with Bun's compatible security updates; retain the audit gate.
