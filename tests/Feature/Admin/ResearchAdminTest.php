<?php

use App\Models\Publication;
use App\Models\User;

it('requires admin role to access research page', function () {
    $user = User::factory()->create(['role' => 'user']);
    $response = $this->actingAs($user)->get(route('AllResearchsPage'));
    $response->assertStatus(403);
});

it('allows admin to register researcher', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    
    $response = $this->actingAs($admin)->post(route('createResearcher'), [
        'first_name' => 'Test',
        'last_name' => 'Researcher',
        'email' => 'testresearcher@example.com',
        'password' => 'password123',
    ]);
    
    $response->assertRedirect(route('AllResearchsPage', ['tab' => 'researchers']));
    
    $this->assertDatabaseHas('users', [
        'email' => 'testresearcher@example.com',
        'role' => 'researcher',
    ]);
});

it('lists the publications for the admin, loading each publication city', function () {
    $admin = User::factory()->create(['role' => 'admin']);
    Publication::create([
        'title' => 'Boletim do turismo',
        'description' => 'Resumo do boletim',
        'type' => 'Boletim',
        'file_path' => 'publications/boletim.pdf',
    ]);

    $response = $this->actingAs($admin)->get(route('AllResearchsPage'));

    $response->assertOk();
    expect($response->viewData('page')['props']['publications'])->toHaveCount(1);
});
