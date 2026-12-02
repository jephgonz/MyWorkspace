<?php
declare(strict_types=1);

use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Schema;

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require __DIR__ . '/../vendor/autoload.php';

try {
    $app = require __DIR__ . '/../bootstrap/app.php';
    $app->make(Illuminate\Contracts\Console\Kernel::class)->bootstrap();

    $adminName = trim((string) getenv('INITIAL_ADMIN_NAME'));
    $adminEmail = strtolower(trim((string) getenv('INITIAL_ADMIN_EMAIL')));
    $adminPassword = (string) getenv('INITIAL_ADMIN_PASSWORD');

    if ($adminName === '' || !filter_var($adminEmail, FILTER_VALIDATE_EMAIL) || strlen($adminPassword) < 12) {
        fwrite(STDERR, "Set INITIAL_ADMIN_NAME, INITIAL_ADMIN_EMAIL, and an INITIAL_ADMIN_PASSWORD of at least 12 characters in the local .env file.\n");
        exit(1);
    }

    if (!Schema::hasTable('helpdesk_users')) {
        fwrite(STDERR, "Run php artisan migrate --force before creating the first administrator.\n");
        exit(1);
    }

    if (DB::table('helpdesk_users')->exists()) {
        fwrite(STDERR, "Helpdesk accounts already exist. No initial admin was created.\n");
        exit(1);
    }

    DB::table('helpdesk_users')->insert([
        'display_name' => $adminName,
        'username' => null,
        'email' => $adminEmail,
        'password_hash' => Hash::make($adminPassword),
        'role' => 'admin',
        'is_active' => true,
        'created_at' => now(),
        'updated_at' => now(),
    ]);

    $envFile = dirname(__DIR__) . '/.env';
    if (is_file($envFile) && is_writable($envFile)) {
        $lines = file($envFile, FILE_IGNORE_NEW_LINES);
        $lines = array_filter($lines, static fn (string $line): bool => !preg_match('/^\s*INITIAL_ADMIN_(?:NAME|EMAIL|PASSWORD)\s*=/', $line));
        file_put_contents($envFile, implode(PHP_EOL, $lines) . PHP_EOL, LOCK_EX);
    }

    fwrite(STDOUT, "Initial admin account created. Sign in at http://localhost/helpdesk/ using the configured admin email and password.\n");
} catch (Throwable $exception) {
    error_log('Helpdesk setup error: ' . $exception->getMessage());
    fwrite(STDERR, "Setup failed. Check the local database configuration. Details are in the PHP error log.\n");
    exit(1);
}
