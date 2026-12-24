<?php
declare(strict_types=1);

require __DIR__.'/lights.php';
require __DIR__.'/weather.php';

// Both feeds are public. Cache outside the site, sharing one request across themes.
function cached(string $key, string $url, int $ttl, callable $parse): array {
    $file = @fopen(dirname(__DIR__, 2).'/.profile-'.$key.'.json', 'c+');
    if (!$file) return [];
    $locked = flock($file, LOCK_EX | LOCK_NB);
    $last = json_decode(stream_get_contents($file), true) ?: [];
    $value = $last['value'] ?? [];
    if ($locked && time() >= ($last['refresh'] ?? 0)) {
        $request = curl_init($url);
        curl_setopt_array($request, [
            CURLOPT_RETURNTRANSFER => true,
            CURLOPT_USERAGENT => 'sahirsharma.com GitHub sky/1.0 (https://sahirsharma.com/)',
            CURLOPT_CONNECTTIMEOUT_MS => 1000,
            CURLOPT_TIMEOUT_MS => 2300,
            CURLOPT_FAILONERROR => true,
            CURLOPT_HTTPHEADER => ['Accept-Language: en-US'],
        ]);
        $latest = $parse((string) curl_exec($request));
        if ($latest) $value = $latest;
        $refresh = time() + ($latest ? $ttl : 180);
        rewind($file);
        ftruncate($file, 0);
        fwrite($file, json_encode(compact('value', 'refresh')));
    }
    fclose($file);
    return $value;
}

$reports = cached('metar', 'https://aviationweather.gov/api/data/metar?ids=KPAO,KNUQ&format=json&hours=2', 300,
    function ($json) {
        $report = observation((array) json_decode($json, true), time());
        return $report ? [$report] : [];
    });
$weeks = cached('weeks', 'https://github.com/users/SahirSSharma/contributions', 3600,
    function ($html) {
        $totals = weeklyCounts($html);
        return count($totals) === 52 ? $totals : [];
    });
$theme = ($_GET['theme'] ?? '') === 'light' ? 'light' : 'dark';
header('Content-Type: image/svg+xml; charset=UTF-8');
header('X-Content-Type-Options: nosniff');
header('Cache-Control: public, max-age=300, stale-while-revalidate=60');
echo paint(new DateTimeImmutable(), $theme, observation($reports, time()), $weeks);
