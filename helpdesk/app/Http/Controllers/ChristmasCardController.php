<?php

namespace App\Http\Controllers;

use App\Support\ChristmasCardDirectory;
use Illuminate\Support\Facades\DB;
use Inertia\Inertia;
use Inertia\Response;

class ChristmasCardController extends Controller
{
    public function index(): Response
    {
        $people = DB::table('helpdesk_christmas_card_recipients')
            ->orderBy('category')
            ->orderBy('group_name')
            ->orderBy('name')
            ->get(['id', 'category', 'group_name', 'subgroup', 'name']);

        return Inertia::render('Admin/ChristmasCardGenerator', [
            'activePage' => 'christmas-card',
            'directory' => ChristmasCardDirectory::categoriesWithGroups($people),
        ]);
    }
}
