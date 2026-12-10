# GEOAS-99 — GitHub/Jira integration test

This file is a test fixture on a dedicated branch. It changes no application code.

Issue: GEOAS-99
Jira project: GEOAS
Repository: boutainajad/geoassist
Opt-in Jira label: github-jira-sync-test

Expected events: branch created -> En cours; PR created -> En cours; PR declined -> En cours; PR merged -> Terminé. Completed issues are excluded from these test rules.

Use the exact issue key in the branch name, commit message, and PR title. Verify the Jira Development panel, audit log, and issue history after each event. Rule activation alone is not proof of delivery.

Synchronization is pending until the GitHub account is connected to this Jira site.
