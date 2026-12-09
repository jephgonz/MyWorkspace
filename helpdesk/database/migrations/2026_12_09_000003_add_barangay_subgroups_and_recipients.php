<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            $table->string('subgroup', 100)->nullable();
        });

        $recipientsByBarangay = [
            '21-C' => [
                'Barangay Captain' => ['Gabrillo, Joenard A.'],
                'Barangay Kagawad' => [
                    'Caagay, Lucilo',
                    'Ratag, Harrish',
                    'Polinio, Gervacio Jr.',
                    'Dayola, Angel Grace',
                    'Ainin, Jainal',
                    'Alegada, Ferdinand',
                    'Ambray, Nora',
                ],
            ],
            '22-C' => [
                'Barangay Captain' => ['Pansoy, Phillip Roy'],
                'Barangay Kagawad' => [
                    'Lacaran, Fortunato',
                    'Rosello, Rogil',
                    'Cabanting, Rogelio',
                    'Niduelan, Romero',
                    'Biscocho, Michel',
                    'Cabingue, Dominador',
                    'Ramones, Helver Mae',
                ],
                'Barangay Admin' => ['Noemi Jamero'],
            ],
            '23-C' => [
                'Barangay Captain' => ['Usman, Johaina'],
                'Barangay Kagawad' => [
                    'Palawan, Amron Walid',
                    'Maca-alang, Norane',
                    'Cadungog, Mamerto',
                    'Mohamad, Bationg',
                    'Lao, Fatima',
                    'Mamosaga, Zainodin',
                    'Bucay, Jasmin',
                ],
                'Barangay Admin' => ['Alimodin Wating Usman'],
            ],
            '24-C' => [
                'Barangay Captain' => ['Jupiter Jorgio Jr.'],
                'Barangay Kagawad' => [
                    'Bautista, Ryan',
                    'Casquejo, Lito',
                    'Galo, Rowena',
                    'Elicor, Christian',
                    'Solarte, Alicia',
                    'Pilones, Diosnesio Jr.',
                    'Arro, Ester',
                ],
            ],
            '25-C' => [
                'Barangay Captain' => ['Maquiling, Lito'],
                'Barangay Kagawad' => [
                    'Feliciano, Francis Lauro',
                    'Palero, Charmine',
                    'Ferrer, Emelda',
                    'Alegata, Richard Bryce',
                    'Galon, Alvin',
                    'Velenzona, Ronald Sr.',
                    'Balmori, Josephine',
                ],
            ],
        ];

        $timestamp = now();
        $recipients = [];
        foreach ($recipientsByBarangay as $barangay => $subgroups) {
            foreach ($subgroups as $subgroup => $names) {
                foreach ($names as $name) {
                    $recipients[] = [
                        'category' => 'barangay',
                        'group_name' => $barangay,
                        'subgroup' => $subgroup,
                        'name' => $name,
                        'created_at' => $timestamp,
                        'updated_at' => $timestamp,
                    ];
                }
            }
        }

        DB::table('helpdesk_christmas_card_recipients')->upsert(
            $recipients,
            ['category', 'group_name', 'name'],
            ['subgroup', 'updated_at'],
        );
    }

    public function down(): void
    {
        Schema::table('helpdesk_christmas_card_recipients', function (Blueprint $table): void {
            $table->dropColumn('subgroup');
        });
    }
};
