<?php

use App\Models\Subscriber;
use Illuminate\Support\Facades\Mail;

function subscribeToNewsletter(string $email, string $ip = '10.0.0.1')
{
    return test()
        ->withServerVariables(['REMOTE_ADDR' => $ip])
        ->from('/')
        ->post('/newsletter', ['email' => $email]);
}

it('stores a new subscriber and answers with a success message', function () {
    Mail::fake();

    $response = subscribeToNewsletter('fulano@exemplo.com');

    $response->assertRedirect('/');
    $response->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');
    expect(session('success'))->not->toContain('fulano@exemplo.com');

    expect(Subscriber::count())->toBe(1);
    $subscriber = Subscriber::first();
    expect($subscriber->email)->toBe('fulano@exemplo.com')
        ->and($subscriber->user_id)->toBeNull();

    Mail::assertNothingSent();
});

it('rejects an invalid e-mail without storing it', function (string $email, string $message) {
    $response = subscribeToNewsletter($email);

    $response->assertRedirect('/');
    $response->assertSessionHasErrors(['email' => $message]);
    $response->assertSessionMissing('success');
    expect(Subscriber::count())->toBe(0);
})->with([
    'empty' => ['', 'Informe seu e-mail.'],
    'not an e-mail' => ['nao-e-um-email', 'Informe um e-mail válido.'],
    'longer than 255 characters' => [str_repeat('a', 250).'@x.com', 'O e-mail pode ter no máximo 255 caracteres.'],
]);

it('does not duplicate a repeated e-mail', function () {
    subscribeToNewsletter('fulano@exemplo.com')->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');
    subscribeToNewsletter('fulano@exemplo.com')->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');

    expect(Subscriber::count())->toBe(1);
});

it('treats case and surrounding spaces as the same e-mail', function () {
    subscribeToNewsletter('fulano@exemplo.com');
    subscribeToNewsletter('  Fulano@Exemplo.COM ')->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');

    expect(Subscriber::count())->toBe(1)
        ->and(Subscriber::first()->email)->toBe('fulano@exemplo.com');
});

it('limits attempts per IP', function () {
    foreach (range(1, 20) as $n) {
        subscribeToNewsletter("pessoa{$n}@exemplo.com")->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');
    }

    $response = subscribeToNewsletter('pessoa21@exemplo.com');

    $response->assertRedirect('/');
    $response->assertSessionHasErrors(['email' => 'Muitas tentativas. Aguarde um minuto e tente novamente.']);
    expect(Subscriber::count())->toBe(20)
        ->and(Subscriber::where('email', 'pessoa21@exemplo.com')->exists())->toBeFalse();
});

it('counts the limit separately for each IP', function () {
    foreach (range(1, 20) as $n) {
        subscribeToNewsletter("pessoa{$n}@exemplo.com", '10.0.0.1');
    }

    subscribeToNewsletter('outra@exemplo.com', '10.0.0.2')->assertSessionHas('success', 'Inscrição registrada. Obrigado pelo interesse!');

    expect(Subscriber::where('email', 'outra@exemplo.com')->exists())->toBeTrue();
});
