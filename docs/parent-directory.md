# Parent Directory

The portal now includes a school-scoped **Parent directory** under the administrator People workspace. It uses the existing `portal_users` and `portal_parent_student_links` contracts and preserves all existing model names.

| Column | Displayed value |
|---|---|
| First name | First token from the parent account name |
| Last name | Remaining tokens from the parent account name |
| Phone number | Parent account phone |
| Email address | Parent account email |
| Home address | Nullable parent account address |
| Child / children | Active linked student account names |

The server procedure `listParentDirectory` is restricted to `super_admin` and `admin` roles, limits results to the current school, and includes only active parent accounts and active parent-child links. Child names are de-duplicated before being returned.

A nullable `address` column was added to the existing `portal_users` table through the non-destructive Drizzle migration `0007_condemned_the_liberteens.sql`. Existing records remain valid because the new field accepts null values. The interface includes loading, error, empty, responsive horizontal-scroll, and no-linked-child states.
