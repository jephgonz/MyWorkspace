<?php

namespace Tests\Feature;

use Illuminate\Support\Carbon;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;
use Inertia\Testing\AssertableInertia as Assert;
use Tests\TestCase;

class DashboardBirthdaysTest extends TestCase
{
    protected function setUp(): void
    {
        parent::setUp();

        Schema::create('helpdesk_users', function ($table): void {
            $table->id();
            $table->string('role');
            $table->boolean('is_active');
        });
        DB::table('helpdesk_users')->insert([
            'id' => 1,
            'role' => 'admin',
            'is_active' => 1,
        ]);
        Schema::create('helpdesk_christmas_card_recipients', function ($table): void {
            $table->id();
            $table->string('category', 30);
            $table->string('group_name', 100);
            $table->string('subgroup', 100)->nullable();
            $table->string('name', 200);
            $table->date('birthday')->nullable();
            $table->string('gender', 10)->nullable();
            $table->timestamps();
            $table->unique(['category', 'group_name', 'name']);
        });
    }

    protected function tearDown(): void
    {
        Carbon::setTestNow();
        Schema::dropIfExists('helpdesk_christmas_card_recipients');
        Schema::dropIfExists('helpdesk_users');

        parent::tearDown();
    }

    private function addPerson(string $name, ?string $birthday): void
    {
        DB::table('helpdesk_christmas_card_recipients')->insert([
            'category' => 'barangay',
            'group_name' => '1-A',
            'subgroup' => 'Barangay Captain',
            'name' => $name,
            'birthday' => $birthday,
            'created_at' => now(),
            'updated_at' => now(),
        ]);
    }

    public function test_dashboard_lists_birthdays_within_thirty_days_soonest_first(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-14 10:00'));
        $this->addPerson('Today Person', '1990-12-14');
        $this->addPerson('Ten Days Person', '1985-12-24');
        $this->addPerson('Thirty Days Person', '2000-01-13');
        $this->addPerson('Thirty One Days Person', '1995-01-14');
        $this->addPerson('Yesterday Person', '1992-12-13');
        $this->addPerson('No Birthday Person', null);

        $this->withSession(['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']])
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('upcomingBirthdays', 3)
                ->where('upcomingBirthdays.0.name', 'Today Person')
                ->where('upcomingBirthdays.0.days_until', 0)
                ->where('upcomingBirthdays.1.name', 'Ten Days Person')
                ->where('upcomingBirthdays.1.days_until', 10)
                ->where('upcomingBirthdays.2.name', 'Thirty Days Person')
                ->where('upcomingBirthdays.2.days_until', 30));
    }

    public function test_late_december_birthdays_roll_over_to_january(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-28 10:00'));
        $this->addPerson('Early January Person', '1990-01-07');

        $this->withSession(['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']])
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('upcomingBirthdays', 1)
                ->where('upcomingBirthdays.0.birthday', '01-07')
                ->where('upcomingBirthdays.0.days_until', 10));
    }

    public function test_feb_29_birthdays_celebrate_on_feb_28_outside_leap_years(): void
    {
        Carbon::setTestNow(Carbon::parse('2027-02-10 10:00'));
        $this->addPerson('Leap Day Person', '2004-02-29');

        $this->withSession(['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']])
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('upcomingBirthdays', 1)
                ->where('upcomingBirthdays.0.birthday', '02-29')
                ->where('upcomingBirthdays.0.days_until', 18));
    }

    public function test_upcoming_birthdays_are_capped_at_eight(): void
    {
        Carbon::setTestNow(Carbon::parse('2026-12-14 10:00'));
        for ($i = 1; $i <= 9; $i++) {
            $this->addPerson("Birthday Person {$i}", '1990-12-20');
        }

        $this->withSession(['user' => ['id' => 1, 'name' => 'Admin', 'role' => 'admin']])
            ->get('/admin')
            ->assertOk()
            ->assertInertia(fn (Assert $page) => $page
                ->component('Admin/Dashboard')
                ->has('upcomingBirthdays', 8));
    }
}
