<?php
declare(strict_types=1);

function paloAltoSky(DateTimeImmutable $when): array {
    $local = $when->setTimezone(new DateTimeZone('America/Los_Angeles'));
    $sun = date_sun_info($local->setTime(12, 0)->getTimestamp(), 37.4419, -122.1430);
    $now = $local->getTimestamp();
    $rise = $sun['sunrise'];
    $set = $sun['sunset'];
    $day = ($now - $rise) / ($set - $rise);
    if ($now < $sun['civil_twilight_begin'] || $now > $sun['civil_twilight_end']) {
        $phase = 'night';
        $progress = ($now - $set + ($now < $rise ? 86400 : 0)) / (86400 - ($set - $rise));
        $x = 682 + 480 * $progress;
        $y = 142 - 65 * sin(M_PI * $progress);
    } else {
        $phase = $now < $rise + 2700 ? 'dawn' : ($now > $set - 2700 ? 'dusk' : 'day');
        $x = 600 + 530 * $day;
        $y = 181 - 113 * sin(M_PI * $day);
    }
    return [$phase, (int) round($x), (int) round($y), season((int) $local->format('n'))];
}

// Prefer Palo Alto. Moffett Field often continues reporting after KPAO closes.
function observation(array $reports, int $now): ?array {
    $best = [];
    foreach ($reports as $report) {
        $id = $report['icaoId'] ?? '';
        $time = $report['obsTime'] ?? 0;
        if (!in_array($id, ['KPAO', 'KNUQ'], true) || !is_int($time)) continue;
        if ($time < $now - 4500 || $time > $now + 300) continue;
        if (empty($report['wxString']) && empty($report['cover'])) continue;
        if ($time > ($best[$id]['obsTime'] ?? 0)) $best[$id] = $report;
    }
    return $best['KPAO'] ?? $best['KNUQ'] ?? null;
}

function conditions(?array $report): string {
    if (!$report) return 'unknown';
    $wx = (string) ($report['wxString'] ?? '');
    $cover = $report['cover'] ?? '';
    if (str_contains($wx, 'TS')) return 'storm';
    if (preg_match('/SN|SG|PL|IC/', $wx)) return 'snowy';
    if (preg_match('/RA|DZ|GR|GS/', $wx)) {
        return str_contains($wx, 'DZ') || str_contains($wx, '-') ? 'drizzle' : 'rain';
    }
    if (preg_match('/FG|BR|HZ|FU/', $wx)) return 'fog';
    if (in_array($cover, ['OVC', 'VV', 'BKN'], true)) return 'overcast';
    if (in_array($cover, ['SCT', 'FEW'], true)) return 'cloudy';
    return 'clear';
}

function paint(DateTimeImmutable $when, string $theme, ?array $report, array $weeks): string {
    [$phase, $x, $y, $season] = paloAltoSky($when);
    $weather = conditions($report);
    $breeze = max($report['wspd'] ?? 0, $report['wgst'] ?? 0) >= 12 ? 'windy' : 'calm';
    $classes = "$season $phase $weather $breeze $theme";
    $scene = file_get_contents(__DIR__.'/'.$phase.'.svg');
    $source = $report ? $report['icaoId'].' '.gmdate('H:i', $report['obsTime']).' UTC' : 'no recent observation';
    return strtr($scene, [
        'class="winter"' => 'class="'.$classes.'"',
        'id="orb"' => 'id="orb" transform="translate('.($x - 1116).' '.($y - 91).')"',
        '<!-- weekly-lights -->' => lights($weeks),
        '<desc>' => "<desc>Palo Alto, $phase. Weather: $weather ($source). ",
    ]);
}
