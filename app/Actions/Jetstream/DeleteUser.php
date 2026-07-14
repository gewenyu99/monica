<?php

namespace App\Actions\Jetstream;

use App\Domains\Settings\ManageUsers\Services\DestroyUser;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Laravel\Jetstream\Contracts\DeletesUsers;

class DeleteUser implements DeletesUsers
{
    /**
     * Delete the given user.
     *
     * @param  mixed  $user
     * @return void
     */
    public function delete($user)
    {
        $author = Auth::user();
        $data = [
            'account_id' => $author->account_id,
            'author_id' => Auth::id(),
            'user_id' => $user->id,
        ];

        app(DestroyUser::class)->execute($data);

        $this->captureAccountDeleted($author, $user);
    }

    private function captureAccountDeleted($author, $user): void
    {
        $token = config('services.posthog.project_token');
        $host = rtrim((string) config('services.posthog.host'), '/');

        if (empty($token) || empty($host) || empty($author?->id)) {
            return;
        }

        rescue(function () use ($author, $user, $host, $token) {
            Http::asJson()->post($host.'/capture/', [
                'api_key' => $token,
                'event' => 'account_deleted',
                'distinct_id' => (string) $author->id,
                'properties' => [
                    '$lib' => 'laravel',
                    'deleted_user_id' => (string) $user->id,
                    'deleted_self' => (int) ($author->id === $user->id),
                    'account_id' => (string) $author->account_id,
                    'actor_is_deleted_user' => (int) ($author->id === $user->id),
                ],
            ]);
        ], report: false);
    }
}
