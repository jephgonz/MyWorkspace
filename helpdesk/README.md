# MyWorkspace

MyWorkspace is a Laravel 12 and Inertia.js administration workspace for internal staff tools. The React 19 frontend provides a monochrome iCloud-inspired interface for managing tasks, administrator accounts, a people directory, database work, and generated documents.

**Development:** Developed with GitHub Copilot

**Tech stack:** PHP 8.2+, Laravel 12, SQLite, MySQL/Aiven for optional backups, Inertia.js 2, React 19, Tailwind CSS 4, Vite 7

**Primary location:** `/admin`

---

## Features

### Dashboard

- Account totals, active accounts, and administrator counts
- Current pending task count
- Completed tasks for the current quarter
- Upcoming task summary

### Task Tracker

- Create, edit, complete, cancel, and delete tasks owned by the signed-in administrator
- Optional due dates and descriptions
- Persistent per-administrator note area
- Tasks sorted by status, due date, completion time, and creation time
- Due-date browser notifications

### Administrator Accounts

- Create and deactivate administrator/staff accounts
- Unique usernames
- Staff accounts can be created but cannot be promoted through the staff management interface
- Admin profile display name, email, username, and password updates

### People Directory

- Manage recipients by category, group, and subgroup
- Manage categories, groups, and subgroups
- Save category, group, and subgroup labels together
- Supports populated barangay, consuls, officials, deputy mayor, district, and other configurable directory categories
- Directory data is shared with the Christmas card generator
- **Export selected people to Excel (.xlsx) with Name, Category, Group, Subgroup, Birthday, and Gender columns**
- Browse and filter recipients by category and group
- View and update birthday and gender information for each person

### Christmas Card Generator

- Browse directory recipients by category and group
- Generate recipient names and card labels for printing
- Configure category-wide and group/subgroup-specific name abbreviations
- Configure optional group label prefixes
- Manage abbreviation and label rules from `/admin/tools/christmas-card`

### ID Card Generator

- Generate SP-style ID card PNG files from a JPEG photo
- Configure nickname, full name, position, employee number, and text sizes
- Preview and download generated cards
- Uses private temporary storage under `storage/app/private/id-generator/cards`
- Requires PHP `gd` with FreeType support and the bundled templates/fonts

### Monthly Allocation Planner

- Generate a monthly CSV containing each weekday
- Persist the monthly target and requested weekday allocation
- Automatically adjust the allocation if the target is too small
- Assign the remaining target total across the final two weekdays
- Generate random reference numbers and 8:00 AM–11:59 AM times
- Select available PNG ads from the configured local directory
- CSV downloads are limited to three requests per minute

### Database Workbench

- Browse tables and paginate records
- Search and configure table columns
- Run read-only SQL; write operations require confirmation
- Export SQLite as a downloadable `.sqlite` file
- Import a SQLite database with a backup snapshot
- Create, edit, and delete rows in compatible tables
- View table counts and database metrics
- Preview and apply backup or restore operations between the local SQLite database and MySQL/Aiven
- Create and download private restore/backup snapshots

### Browser Notifications

- Enable or disable browser notifications per administrator
- Configure task due-date reminders
- Poll `/admin/notifications` for due tasks

---

## Database

SQLite is the default application database and should remain the primary runtime database.

MySQL/Aiven is optional and is used for database backup and restore operations. It is not the normal application traffic database.

### Active Tables

| Table | Purpose |
|-------|---------|
| `helpdesk_users` | Administrators/staff, usernames, password hashes, roles, and active status |
| `helpdesk_task_tracker` | Per-administrator tasks, due dates, status, and completion timestamps |
| `helpdesk_task_tracker_notes` | One persistent task board note per administrator |
| `helpdesk_notification_settings` | Browser notification preferences |
| `helpdesk_settings` | Application settings such as monthly allocation targets |
| `helpdesk_christmas_card_recipients` | People directory entries |
| `helpdesk_christmas_card_categories` | Directory categories |
| `helpdesk_christmas_card_groups` | Directory groups |
| `helpdesk_christmas_card_subgroups` | Directory subgroups |
| `helpdesk_christmas_card_abbreviation_rules` | Christmas card recipient name abbreviations |
| `helpdesk_christmas_card_group_label_rules` | Optional Christmas card group label prefixes |
| `migrations` | Laravel migration history |

Several retired features had tables removed intentionally by migrations. Tickets, notices, chat tables, task-board tables, and database cache tables are not part of the current application.

---

## Requirements

- Windows with XAMPP or another Apache/PHP environment
- PHP 8.2+
- Composer
- Node.js and npm
- SQLite 3
- PHP PDO SQLite
- PHP GD and FreeType support for ID card generation
- Optional: MySQL/Aiven credentials for database sync

---

## Installation

Run these commands from the project directory.

### XAMPP Setup

```powershell
if (!(Test-Path .env)) {
    Copy-Item .env.example .env
}

if (!(Test-Path database\database.sqlite)) {
    New-Item -ItemType File -Path database\database.sqlite | Out-Null
}

composer install
npm install
php artisan key:generate
php artisan migrate --force
npm run build
```

The application is designed to run under a subdirectory such as:

```text
http://localhost/helpdesk
```

### Vercel Setup

The repository includes `api/index.php`, `vercel.json`, `.vercelignore`, and an `npm run vercel-build` script. They provide the Laravel serverless entry point and route public Vite assets before forwarding application requests to Laravel.

Vercel deployment still requires external services:

1. Configure MySQL/Aiven as the application database; local SQLite is not durable on Vercel.
2. Use signed cookie sessions or configure a database/Redis session store.
3. Use `array` or an external cache store instead of file cache.
4. Move ID cards, database exports, snapshots, and monthly ad files to durable external storage.
5. Run migrations against the deployed database.

The PHP runtime in `vercel.json` is `vercel-php@0.7.4`. If Vercel reports that this runtime is unavailable, update it only to a PHP runtime version currently supported by your Vercel account or PHP adapter.

Configure these variables in the Vercel project settings:

| Variable | Recommended Vercel value |
|----------|--------------------------|
| `APP_NAME` | `MyWorkspace` |
| `APP_ENV` | `production` |
| `APP_KEY` | A generated 32-byte Laravel key |
| `APP_DEBUG` | `false` |
| `APP_URL` | Your deployed Vercel URL |
| `ASSET_URL` | Your deployed Vite asset URL or leave empty if assets are on the same origin |
| `DB_CONNECTION` | `mysql` |
| `MYSQL_DATABASE` | The deployed MySQL/Aiven database name |
| `DB_HOST` | The deployed MySQL/Aiven host |
| `DB_PORT` | `3306` or the provider port |
| `DB_USERNAME` | Database username |
| `DB_PASSWORD` | Database password |
| `DB_SSL_CA` | Provider CA path or appropriate Laravel PDO SSL configuration |
| `SESSION_DRIVER` | `cookie` for a stateless serverless setup |
| `SESSION_PATH` | `/` |
| `SESSION_SECURE_COOKIE` | `true` |
| `CACHE_STORE` | `array` or a durable external cache |

Do not use `DB_CONNECTION=sqlite` on Vercel without external SQLite storage. The local `database/database.sqlite` file is not durable, writable across serverless instances, or suitable for concurrent writes.

Before the first deployment:

```powershell
composer install --no-dev --optimize-autoloader
npm install
npm run build
php artisan migrate --force
```

Run migrations locally only after configuring Laravel to connect to the deployed database, or run them through a secure deployment/migration job. Avoid running `migrate:fresh` or `db:wipe` in production.

### Create the First Administrator

Set these values in `.env`, then run the setup script once:

```dotenv
INITIAL_ADMIN_NAME=
INITIAL_ADMIN_EMAIL=
INITIAL_ADMIN_PASSWORD=
```

```powershell
php bin/setup.php
```

Remove the `INITIAL_ADMIN_*` variables after setup. The setup script refuses to overwrite an existing administrator setup.

### Existing Installation

Preserve the existing `.env` and `database/database.sqlite` files, then update dependencies and migrations:

```powershell
composer install
npm install
php bin/migrate.php
php artisan migrate --force
npm run build
```

> [!WARNING]
> Do not run `migrate:fresh`, `db:wipe`, or rollback migrations that remove legacy features. These operations can permanently destroy application data or removed data schemas.

---

## Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `APP_NAME` | Application name | `MyWorkspace` |
| `APP_ENV` | Environment | `local` |
| `APP_KEY` | Laravel encryption key | Required |
| `APP_DEBUG` | Debug mode | `true` |
| `APP_URL` | Public application URL | `http://localhost/helpdesk` |
| `ASSET_URL` | Public Vite asset base | `/helpdesk/public` |
| `APP_TIMEZONE` | Application timezone | `Asia/Manila` |
| `LOG_CHANNEL` | Laravel log channel | `stack` |
| `LOG_LEVEL` | Log level | `debug` |
| `DB_CONNECTION` | Primary database connection | `sqlite` |
| `DB_DATABASE` | SQLite database path | `database/database.sqlite` |
| `MYSQL_DATABASE` | Optional MySQL/Aiven database | Empty |
| `DB_HOST` | Optional MySQL/Aiven host | Empty |
| `DB_PORT` | Optional MySQL/Aiven port | `3306` |
| `DB_USERNAME` | Optional MySQL/Aiven username | Empty |
| `DB_PASSWORD` | Optional MySQL/Aiven password | Empty |
| `DB_SSL_CA` | Optional MySQL SSL CA path | `config/certs/ca.pem` |
| `SESSION_DRIVER` | Session storage | `file` |
| `SESSION_COOKIE` | Session cookie name | `myworkspace` |
| `CACHE_STORE` | Cache storage | `file` |
| `MONTHLY_PLAN_NUMBER` | Number column in monthly CSV exports | Config default |
| `MONTHLY_PLAN_AD_DIRECTORY` | Local directory containing PNG ad assets | Config default |
| `INITIAL_ADMIN_NAME` | One-time setup administrator name | Empty |
| `INITIAL_ADMIN_EMAIL` | One-time setup administrator email | Empty |
| `INITIAL_ADMIN_PASSWORD` | One-time setup password | Empty |

The monthly allocation defaults are defined in `config/monthly-allocation.php`.

---

## Development

Start the full development stack:

```powershell
composer dev
```

This runs the Laravel server, queue listener, Pail log viewer, and Vite development server concurrently.

Start services individually:

```powershell
php artisan serve
php artisan queue:listen --tries=1 --timeout=0
php artisan pail --timeout=0
npm run dev
```

Build production assets:

```powershell
npm run build
```

---

## Testing

Run the complete PHP test suite:

```powershell
composer test
# or
php artisan test
```

The JavaScript tests cover Christmas card name formatting and monthly allocation calculation. Run them with the repository's configured JavaScript test runner if it is available in the current environment.

---

## Routes

All application administration routes are protected by the `admin` middleware.

| Area | Route |
|------|-------|
| Dashboard | `/admin` |
| Task tracker | `/admin/task-tracker` |
| Administrators | `/admin/users` |
| Database workbench | `/admin/database` |
| People directory | `/admin/people-directory` |
| SP ID generator | `/admin/tools/id-generator` |
| Christmas card generator | `/admin/tools/christmas-card` |
| Monthly allocation | `/admin/tools/monthly-allocation` |
| Notification settings | `/admin/notifications/settings` |
| Profile update | `/profile` |

The landing page is available at `/` and `/landing`. Administrator sign-in is available at `/login` and `/admin/login`.

---

## Key Implementation Details

- Authentication is session-based through `AuthController`; middleware verifies that the session user is an active administrator.
- Staff accounts are distinct in the user schema but are not granted the admin routes.
- React pages are rendered by Inertia through `resources/js/Pages/Admin`.
- Shared layout, navigation, profile, notification, and form components are under `resources/js/Components`.
- Tailwind CSS 4 is configured through `@tailwindcss/vite` in `vite.config.js`.
- Custom iCloud utility classes and theme colors are defined in `resources/css/app.css`.
- Vite asset URLs respect `ASSET_URL`.
- Database sync logic is implemented in `app/Services/DatabaseSyncService.php`.
- ID card composition is implemented in `app/Services/IdCardGenerator.php`.
- Christmas card directory taxonomy and migration-safe seed behavior are implemented in `app/Support/ChristmasCardDirectory.php`.

---

## Security and Data Notes

- SQLite and database export files contain password hashes and application data. Keep them private.
- Database backups and ID card outputs are stored outside public web paths.
- SQL write queries require explicit UI confirmation.
- Database imports and restore operations create snapshots before replacing managed data.
- Local SQLite remains authoritative unless an administrator intentionally restores or clones from MySQL/Aiven.
- ID card uploads accept JPEG images and are limited to 5 MB.
- The monthly CSV download route is throttled to three requests per minute.

---

## Project Structure

```text
helpdesk/
├── app/
│   ├── Http/Controllers/       # Routes and application actions
│   ├── Http/Middleware/        # Admin and Inertia middleware
│   ├── Models/                 # Application models
│   ├── Services/               # Database sync and ID card generation
│   └── Support/                # Shared directory/card domain helpers
├── bin/
│   ├── migrate.php             # Idempotent legacy account migration
│   └── setup.php               # First-administrator setup
├── database/
│   ├── migrations/             # Schema and data migrations
│   └── database.sqlite         # Local runtime database, gitignored
├── public/
│   └── build/                  # Vite build output, gitignored
├── resources/
│   ├── css/app.css             # Tailwind theme and custom utilities
│   └── js/
│       ├── Components/         # Shared React components
│       └── Pages/Admin/        # Inertia admin pages
├── routes/web.php              # Application routes
├── storage/app/private/        # Private exports, snapshots, and cards
├── tests/                      # PHP and JavaScript tests
├── .env.example
├── composer.json
├── package.json
└── vite.config.js
```
