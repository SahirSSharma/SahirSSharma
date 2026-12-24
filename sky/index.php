<?php
declare(strict_types=1);
require __DIR__.'/lights.php';

// Keep only weekly totals outside the document root. No GitHub token or visitor data.
function activity(string $cache): array {
    $saved = is_file($cache) ? json_decode((string) @file_get_contents($cache), true) : null;
    $weeks = $saved['weeks'] ?? [];
    if (time() < ($saved['refresh'] ?? 0)) return $weeks;

    $request = curl_init('https://github.com/users/SahirSSharma/contributions');
    curl_setopt_array($request, [
        CURLOPT_RETURNTRANSFER => true,
        CURLOPT_USERAGENT => 'sahirsharma.com GitHub profile image',
        CURLOPT_CONNECTTIMEOUT_MS => 1200,
        CURLOPT_TIMEOUT_MS => 2800,
        CURLOPT_FAILONERROR => true,
        CURLOPT_HTTPHEADER => ['Accept-Language: en-US'],
    ]);
    $latest = weeklyCounts((string) curl_exec($request));
    $ok = count($latest) === 52;
    if ($ok) $weeks = $latest;
    $refresh = time() + ($ok ? 3600 : 300);
    @file_put_contents($cache, json_encode(compact('refresh', 'weeks')), LOCK_EX);
    return $weeks;
}

$theme = ($_GET['theme'] ?? '') === 'light' ? 'light' : 'dark';
$now = new DateTimeImmutable('now', new DateTimeZone('America/Los_Angeles'));
$season = season((int) $now->format('n'));
$scene = file_get_contents(__DIR__.'/'.$theme.'.svg');
$weeks = activity(dirname(__DIR__, 2).'/.profile-sky.json');
header('Content-Type: image/svg+xml; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=3600, stale-while-revalidate=86400');
echo str_replace(['class="winter"', '<!-- weekly-lights -->'], ['class="'.$season.'"', lights($weeks)], $scene);
