<?php

use App\Http\Controllers\TaskTrackerController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\BrowserNotificationController;
use App\Http\Controllers\ChristmasCardAbbreviationController;
use App\Http\Controllers\ChristmasCardController;
use App\Http\Controllers\ChristmasCardGroupLabelRuleController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\DatabaseController;
use App\Http\Controllers\IdGeneratorController;
use App\Http\Controllers\MonthlyAllocationController;
use App\Http\Controllers\PeopleDirectoryController;
use App\Http\Controllers\ProfileController;
use App\Http\Controllers\UserController;
use Illuminate\Support\Facades\Route;

Route::get('/', fn () => inertia('Landing/LandingPage'))->name('home');
Route::redirect('/login', '/admin/login')->name('login');
Route::get('/landing', fn () => inertia('Landing/LandingPage'))->name('landing');
Route::get('/admin/login', [AuthController::class, 'show'])->name('admin.login');
Route::post('/admin/login', [AuthController::class, 'login'])->middleware('throttle:5,1')->name('admin.login.submit');
Route::post('/logout', [AuthController::class, 'logout'])->name('logout');
Route::redirect('/dashboard', '/');

Route::middleware('admin')->prefix('admin')->name('admin.')->group(function (): void {
    Route::get('/', [DashboardController::class, 'admin'])->name('dashboard');
    Route::get('/notifications', [BrowserNotificationController::class, 'poll'])->name('notifications.poll');
    Route::get('/notifications/settings', [BrowserNotificationController::class, 'settings'])->name('notifications.settings');
    Route::post('/notifications/settings', [BrowserNotificationController::class, 'updateSettings'])->name('notifications.settings.update');
    Route::get('/task-tracker', [TaskTrackerController::class, 'index'])->name('task-tracker');
    Route::post('/task-tracker/note', [TaskTrackerController::class, 'saveNote'])->name('task-tracker.note');
    Route::post('/task-tracker', [TaskTrackerController::class, 'store'])->name('task-tracker.store');
    Route::post('/task-tracker/{task}/complete', [TaskTrackerController::class, 'complete'])->name('task-tracker.complete');
    Route::post('/task-tracker/{task}', [TaskTrackerController::class, 'update'])->name('task-tracker.update');
    Route::post('/task-tracker/{task}/delete', [TaskTrackerController::class, 'destroy'])->name('task-tracker.destroy');
    Route::get('/users', [UserController::class, 'index'])->name('users');
    Route::post('/users', [UserController::class, 'store'])->name('users.store');
    Route::post('/users/status', [UserController::class, 'setStatus'])->name('users.status');
    Route::get('/database', [DatabaseController::class, 'index'])->name('database');
    Route::post('/database/backup/preview', [DatabaseController::class, 'clonePreview'])->name('database.backup.preview');
    Route::post('/database/backup', [DatabaseController::class, 'cloneDatabase'])->name('database.backup');
    Route::get('/database/backup-snapshots/{backup}', [DatabaseController::class, 'downloadBackupSnapshot'])->name('database.backup-snapshot');
    Route::get('/database/export', [DatabaseController::class, 'export'])->name('database.export');
    Route::post('/database/import', [DatabaseController::class, 'import'])->name('database.import');
    Route::get('/database/metrics', [DatabaseController::class, 'metrics'])->name('database.metrics');
    Route::post('/database/query', [DatabaseController::class, 'query'])->name('database.query');
    Route::get('/database/table', [DatabaseController::class, 'table'])->name('database.table');
    Route::get('/database/record/create', [DatabaseController::class, 'createForm'])->name('database.record.create');
    Route::get('/database/record/edit', [DatabaseController::class, 'editForm'])->name('database.record.edit');
    Route::post('/database/record/save', [DatabaseController::class, 'saveRecord'])->name('database.record.save');
    Route::post('/database/record/delete', [DatabaseController::class, 'deleteRecord'])->name('database.record.delete');
    Route::get('/people-directory', [PeopleDirectoryController::class, 'index'])->name('people-directory');
    Route::post('/people-directory', [PeopleDirectoryController::class, 'store'])->name('people-directory.store');
    Route::post('/people-directory/categories', [PeopleDirectoryController::class, 'storeCategory'])->name('people-directory.categories.store');
    Route::post('/people-directory/categories/{category}', [PeopleDirectoryController::class, 'updateCategory'])->name('people-directory.categories.update');
    Route::post('/people-directory/categories/{category}/save-all', [PeopleDirectoryController::class, 'saveCategoryChanges'])->name('people-directory.categories.save-all');
    Route::post('/people-directory/categories/{category}/delete', [PeopleDirectoryController::class, 'destroyCategory'])->name('people-directory.categories.destroy');
    Route::post('/people-directory/categories/{category}/groups', [PeopleDirectoryController::class, 'storeGroup'])->name('people-directory.groups.store');
    Route::post('/people-directory/groups/{group}', [PeopleDirectoryController::class, 'updateGroup'])->name('people-directory.groups.update');
    Route::post('/people-directory/groups/{group}/delete', [PeopleDirectoryController::class, 'destroyGroup'])->name('people-directory.groups.destroy');
    Route::post('/people-directory/categories/{category}/subgroups', [PeopleDirectoryController::class, 'storeSubgroup'])->name('people-directory.subgroups.store');
    Route::post('/people-directory/subgroups/{subgroup}', [PeopleDirectoryController::class, 'updateSubgroup'])->name('people-directory.subgroups.update');
    Route::post('/people-directory/subgroups/{subgroup}/delete', [PeopleDirectoryController::class, 'destroySubgroup'])->name('people-directory.subgroups.destroy');
    Route::post('/people-directory/{person}', [PeopleDirectoryController::class, 'update'])->name('people-directory.update');
    Route::post('/people-directory/{person}/delete', [PeopleDirectoryController::class, 'destroy'])->name('people-directory.destroy');
    Route::get('/tools/id-generator', [IdGeneratorController::class, 'index'])->name('tools.id-generator');
    Route::get('/tools/christmas-card', [ChristmasCardController::class, 'index'])->name('tools.christmas-card');
    Route::post('/tools/christmas-card/abbreviations', [ChristmasCardAbbreviationController::class, 'store'])->name('tools.christmas-card.abbreviations.store');
    Route::post('/tools/christmas-card/abbreviations/{rule}', [ChristmasCardAbbreviationController::class, 'update'])->name('tools.christmas-card.abbreviations.update');
    Route::post('/tools/christmas-card/abbreviations/{rule}/delete', [ChristmasCardAbbreviationController::class, 'destroy'])->name('tools.christmas-card.abbreviations.destroy');
    Route::post('/tools/christmas-card/group-label-rules', [ChristmasCardGroupLabelRuleController::class, 'store'])->name('tools.christmas-card.group-label-rules.store');
    Route::post('/tools/christmas-card/group-label-rules/{rule}', [ChristmasCardGroupLabelRuleController::class, 'update'])->name('tools.christmas-card.group-label-rules.update');
    Route::post('/tools/christmas-card/group-label-rules/{rule}/delete', [ChristmasCardGroupLabelRuleController::class, 'destroy'])->name('tools.christmas-card.group-label-rules.destroy');
    Route::post('/tools/id-generator', [IdGeneratorController::class, 'generate'])->name('tools.id-generator.generate');
    Route::get('/tools/id-generator/preview/{file}', [IdGeneratorController::class, 'preview'])->name('tools.id-generator.preview');
    Route::get('/tools/id-generator/download/{file}', [IdGeneratorController::class, 'download'])->name('tools.id-generator.download');
    Route::get('/tools/monthly-allocation', [MonthlyAllocationController::class, 'index'])->name('tools.monthly-allocation');
    Route::post('/tools/monthly-allocation/download', [MonthlyAllocationController::class, 'download'])
        ->middleware('throttle:3,1')
        ->name('tools.monthly-allocation.download');
});

Route::post('/profile', [ProfileController::class, 'update'])->middleware('admin')->name('profile.update');
