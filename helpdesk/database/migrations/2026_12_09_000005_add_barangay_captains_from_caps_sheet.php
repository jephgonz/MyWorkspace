<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Support\Facades\DB;

return new class extends Migration
{
    public function up(): void
    {
        $captainsByBarangay = [
            '1-A' => ['Arnel Policarpio'],
            '2-A' => ['Carlos S. Garcia'],
            '3-A' => ['Edwin Susada Calustre'],
            '4-A' => ['Romaranje Nocom'],
            '5-A' => ['Gilber Sr. Pasaol Mata'],
            '6-A' => ['Jennifer Pilleren Librado'],
            '7-A' => ['Michael John Orilla'],
            '8-A' => ['James Jamison Abadilla'],
            '9-A' => ['Suzette Locson Rodriguez'],
            '10-A' => ['Mark Anthony Castro Cayetano'],
            '11-B' => ['Martinafe Acenas Arabiana'],
            '12-B' => ['Shelyric Cabradillas Tumabang'],
            '13-B' => ['Ronnie Alberina Galan'],
            '14-B' => ['Genevieve Arcillas'],
            '15-B' => ['Reynaldo Roldan Inayangan'],
            '16-B' => ['Benedicto Ramento Jr.'],
            '17-B' => ['Jose L. Gamolo'],
            '18-B' => ['Whelma L. Lozada'],
            '19-B' => ['Loreto Gales Nicolas'],
            '20-B' => ['Eduardo Jose Vergara'],
            '21-C' => ['Joenard A. Gabrillo'],
            '22-C' => ['Phillip Roy Pansoy'],
            '23-C' => ['Johaina Usman'],
            '24-C' => ['Jupiter Jorgio Jr.'],
            '25-C' => ['Lito Maquiling'],
            '26-C' => ['Eddie Ilao'],
            '27-C' => ['Robert Mendoza'],
            '28-C' => ['Nelliegar Unciano'],
            '29-C' => ['Maria Estrella S. Ong'],
            '30-C' => ['Fidelo Almirante'],
            '31-D' => ['Norma Napalan Caballero'],
            '32-D' => ['Rolando Sr. Raril Bantayan'],
            '33-D' => ['Wilfredo Manligas Moscare'],
            '34-D' => ['Eileen Khlair G. Guevara'],
            '35-D' => ['George Ung Balite'],
            '36-D' => ['Anita Calvez Bonjoc'],
            '37-D' => ['Prime S. Atillo'],
            '38-D' => ['Mila P. Arabis'],
            '39-D' => ['Gary Barriga'],
            '40-D' => ['Felizardo Delgado Villacampa'],
            'Bago Aplaya' => ['Marlon Campos'],
            'Bago Gallera' => ['Rey Gervacio'],
            'Baliok' => ['Ricky Liparanon'],
            'Bucana' => ['Robert Olan-olan'],
            'Catalunan Grande' => ['January Duterte'],
            'Catalunan Pequeño' => ['Rodrigo Tangaro'],
            'Dumoy' => ['Jessie Mar Culaste'],
            'Langub' => ['Leilanie Bacalso'],
            'Ma-a' => ['Pacito Jr. Cañete'],
            'Magtuod' => ['Jamie Gorre'],
            'Matina Aplaya' => ['Nestor Cirunay'],
            'Matina Crossing' => ['Joel Santes'],
            'Matina Pangi' => ['Benjamin Badon'],
            'Talomo Proper' => ['Rene Alexis Villarente'],
        ];

        $existing = [];
        foreach (DB::table('helpdesk_christmas_card_recipients')
            ->where('category', 'barangay')
            ->get(['group_name', 'name']) as $recipient) {
            $existing[$recipient->group_name][$recipient->name] = true;
        }

        $timestamp = now();
        $recipients = [];
        foreach ($captainsByBarangay as $barangay => $names) {
            foreach ($names as $name) {
                if (isset($existing[$barangay][$name])) {
                    continue;
                }

                $recipients[] = [
                    'category' => 'barangay',
                    'group_name' => $barangay,
                    'subgroup' => 'Barangay Captain',
                    'name' => $name,
                    'created_at' => $timestamp,
                    'updated_at' => $timestamp,
                ];
            }
        }

        if ($recipients !== []) {
            DB::table('helpdesk_christmas_card_recipients')->insert($recipients);
        }
    }

    public function down(): void {}
};
