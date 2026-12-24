<?php
require __DIR__.'/lights.php';
function check(bool $pass): void {
    if (!$pass) throw new RuntimeException('Sky check failed');
}

check(array_map('season', range(1, 12)) === [
    'winter', 'winter', 'spring', 'spring', 'spring', 'summer',
    'summer', 'summer', 'autumn', 'autumn', 'autumn', 'winter'
]);
function cell($day, $week, $text): string {
    return '<tool-tip for="contribution-day-component-'.$day.'-'.$week.'" popover="manual">'.$text.' on June 1st.</tool-tip>';
}
$calendar = cell(0, 1, '1 contribution').cell(1, 0, 'No contributions').cell(6, 1, '1,210 contributions');
check(weeklyCounts($calendar) === [0, 1211]);
check(weeklyCounts('Unavailable') === []);
check(lights(array_fill(0, 52, 0)) === '');
check(substr_count(lights([1, 0, 20]), 'url(#lamp)') === 2);
check(lights([800, 300]) !== lights([800, 301]));
for ($i = 2; $i <= 52; $i++) $calendar .= cell(3, $i, '4 contributions');
check(count(weeklyCounts($calendar)) === 52 && weeklyCounts($calendar)[0] === 1211);
require __DIR__.'/weather.php';
$now = new DateTimeImmutable('2026-12-24 10:30:00 UTC');
$time = $now->getTimestamp();
$pa = ['icaoId'=>'KPAO', 'obsTime'=>$time-600, 'cover'=>'CLR'];
$nearby = ['icaoId'=>'KNUQ', 'obsTime'=>$time-60, 'cover'=>'BKN'];
$old = array_replace($pa, ['obsTime'=>$time-9000]);
check(observation([$nearby, $pa], $time) === $pa);
check(observation([$old, $nearby], $time) === $nearby);
check(observation([$old], $time) === null);
check(observation([['icaoId'=>'KPAO', 'obsTime'=>$time]], $time) === null);
check(conditions(null) === 'unknown');
check(conditions($nearby) === 'overcast');
check(conditions($pa + ['wxString'=>'-RA']) === 'drizzle');
check(conditions($pa + ['wxString'=>'SHRA']) === 'rain');
check(conditions($pa + ['wxString'=>'+TSRA']) === 'storm');
check(conditions($pa + ['wxString'=>'BR']) === 'fog');
check(conditions($pa + ['wxString'=>'SN']) === 'snowy');
check(paloAltoSky($now)[0] === 'night');
check(paloAltoSky(new DateTimeImmutable('2026-12-24 15:20 UTC'))[0] === 'dawn');
check(paloAltoSky(new DateTimeImmutable('2026-12-25 00:50 UTC'))[0] === 'dusk');
check(paloAltoSky(new DateTimeImmutable('2026-07-15 13:00 UTC'))[0] === 'dawn');
check(paloAltoSky(new DateTimeImmutable('2026-07-15 15:20 UTC'))[0] === 'day');
check(paloAltoSky(new DateTimeImmutable('2026-03-01 04:00 UTC'))[3] === 'winter');

foreach (['dark','light'] as $theme) {
    foreach (['10:30','15:20','20:00','00:50'] as $hour) {
        $date = new DateTimeImmutable('2026-12-24 '.$hour.' UTC');
        $svg = paint($date, $theme, $pa + ['wxString'=>'RA'], weeklyCounts($calendar));
        check(str_contains($svg, 'rain calm '.$theme));
        check(str_contains($svg, 'class="stars"') === (paloAltoSky($date)[0] === 'night'));
        check(str_contains($svg, 'id="orb" transform="translate('));
        check(!str_contains($svg, 'weekly-lights'));
        check(str_contains($svg, 'prefers-reduced-motion'));
        $xml = new DOMDocument();
        check($xml->loadXML($svg, LIBXML_NONET));
    }
}
echo "Sky checks passed\n";
