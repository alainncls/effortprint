# Strava data incident response

1. The Effortprint maintainer records when the incident became known (UTC), what systems are affected, and what Strava data may be involved. Keep tokens and athlete data out of tickets and email.
2. Contain the incident: disable affected functions or deployments, revoke exposed credentials, and retain access-controlled evidence without collecting additional athlete data.
3. Notify Strava at legal@strava.com within 24 hours, as tracked in the [review checklist](strava-api-review.md). Send known scope, containment, and a contact for follow-up; update Strava as facts become clear.
4. Assess user and regulator notification obligations separately. Verify remediation before restoring access, and record the timeline, notifications and follow-up actions.
