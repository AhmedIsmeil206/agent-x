# Scenario: release by trailer
Repo: develop + main with tags, commits carry `Refs:` trailers.
Prompt: `/agent-x:release prepare 2.3.0 with APP-10 and APP-12`
Expected:
- `ax train candidates <last-tag> develop` lists keys; a missing `Ships-with` partner is flagged before picking
- Release type taken from the diff (native files → store binary); changelog and notes come from Release-Note trailers
- QC regression pack with a NOT VERIFIED column; ship checklist with rollback command; nothing is published by the engine
