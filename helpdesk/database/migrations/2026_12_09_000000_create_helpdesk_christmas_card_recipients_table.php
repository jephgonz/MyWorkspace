<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            $table->id();
            $table->string('category', 30);
            $table->string('group_name', 100);
            $table->string('name', 200);
            $table->timestamps();
            $table->unique(['category', 'group_name', 'name'], 'idx_christmas_recipients_group_name');
            $table->index(['category', 'group_name'], 'idx_christmas_recipients_group');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('helpdesk_christmas_card_recipients');
    }
};
