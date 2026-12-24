<?php
declare(strict_types=1);

// The public calendar is arranged by weekday first, then by week.
function weeklyCounts(string $calendar): array {
    preg_match_all('/for="contribution-day-component-[0-6]-(\d{1,2})"[^>]*>(No|[\d,]+) contributions? on /', $calendar, $matches, PREG_SET_ORDER);
    $weeks = [];
    foreach ($matches as $cell) {
        $week = (int) $cell[1];
        $weeks[$week] = ($weeks[$week] ?? 0) + (int) str_replace(',', '', $cell[2]);
    }
    ksort($weeks);
    return array_slice($weeks, -52);
}

function season(int $month): string {
    return ['winter', 'spring', 'summer', 'autumn'][intdiv($month, 3) % 4];
}

// Compress the range so a quiet week still lights a window on the shoreline.
function lights(array $weeks): string {
    $svg = '';
    $scale = log1p(max([1, ...$weeks]));
    foreach ($weeks as $i => $count) {
        if (!$count) continue;
        $power = log1p($count) / $scale;
        $x = 558 + $i * 10 + (7 * $i % 5);
        $y = 284 - round(abs($i - 25) * .76) - (5 * $i % 7);
        $r = round(.9 + $power, 3);
        $glow = round(2 + 6 * $power, 3);
        $opacity = round(.28 + .64 * $power, 4);
        $svg .= '<g opacity="'.$opacity.'"><circle cx="'.$x.'" cy="'.$y.'" r="'.$glow.'" fill="url(#lamp)"/>'.
                '<circle cx="'.$x.'" cy="'.$y.'" r="'.$r.'" fill="#fff6b7"/></g>';
    }
    return $svg;
}
