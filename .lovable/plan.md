## Plan

I found the two course sessions in the database and they are published, but the public website is not receiving them. The current public sessions view is blocked by row-level access rules for anonymous visitors, so `/cursos` thinks there are no upcoming dates.

### What I will fix

1. **Show the configured dates on `/cursos`**
   - Add the missing public read rule for published course sessions attached to visible courses.
   - Keep admin-only write access unchanged.
   - Verify the course cards show the next configured session instead of “Fechas próximamente”.

2. **Make “Avísame cuando haya fecha” actually useful**
   - Keep saving user interest when no dates exist.
   - When an admin creates or publishes a new session, notify people who had requested alerts for that course.
   - After notifying them, optionally convert/clean those interest records so users do not stay stuck in “Próximamente”.

3. **Make real registrations appear in admin and user account**
   - Ensure session registrations are linked to the logged-in user when possible, not only stored by email.
   - Keep account lookup by email as a fallback for previous records.
   - Make admin session registration lists reflect new enrollments.

4. **Improve admin course-session workflow**
   - When a session is created or changed to published, trigger the waiting-list notification.
   - Show clear success/error feedback in the admin panel if the alert job runs or fails.

5. **Email reliability**
   - Use the already verified sender domain for course emails.
   - Preserve existing admin notifications and student confirmation emails.
   - Add logging around the alert/registration email paths so failures are visible instead of silently feeling like buttons do nothing.

### Technical notes

- Database change: add a safe public read policy for published sessions on visible courses.
- Code changes: update the course registration server function to store `user_id`; add a server function for notifying waiting users when sessions open; update the admin session editor to call it after publishing/creating sessions.
- No change to payments or unrelated site pages.