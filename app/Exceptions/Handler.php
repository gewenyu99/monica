<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Http;
use Throwable;

class Handler extends ExceptionHandler
{
    /**
     * A list of the exception types that are not reported.
     *
     * @var array<int, class-string<Throwable>>
     */
    protected $dontReport = [
        //
    ];

    /**
     * A list of the inputs that are never flashed for validation exceptions.
     *
     * @var list<string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     *
     * @return void
     */
    public function register()
    {
        $this->reportable(function (Throwable $e) {
            if (app()->bound('sentry')) {
                app('sentry')->captureException($e);
            }

            $this->capturePosthogException($e);
        });
    }

    private function capturePosthogException(Throwable $e): void
    {
        $token = config('services.posthog.project_token');
        $host = rtrim((string) config('services.posthog.host'), '/');

        if (empty($token) || empty($host)) {
            return;
        }

        $userId = Auth::id();

        rescue(function () use ($e, $host, $token, $userId) {
            Http::asJson()->post($host.'/capture/', [
                'api_key' => $token,
                'event' => 'server_exception_captured',
                'distinct_id' => $userId ? (string) $userId : 'server-exception',
                'properties' => [
                    '$lib' => 'laravel',
                    'exception_class' => $e::class,
                    'exception_code' => (string) $e->getCode(),
                    'has_authenticated_user' => (int) ($userId !== null),
                ],
            ]);
        ], report: false);
    }
}
