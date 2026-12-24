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
for ($i = 2; $i <= 52; $i++) $calendar .= cell(3, $i, '4 contributions');
check(count(weeklyCounts($calendar)) === 52 && weeklyCounts($calendar)[0] === 1211);
foreach (['dark','light'] as $theme) {
    $svg = file_get_contents(__DIR__.'/'.$theme.'.svg');
    check(substr_count($svg, '<!-- weekly-lights -->') === 1);
    check(str_contains($svg, 'prefers-reduced-motion'));
    $xml = new DOMDocument();
    check($xml->loadXML(str_replace('<!-- weekly-lights -->', lights(weeklyCounts($calendar)), $svg), LIBXML_NONET));
}
echo "Sky checks passed\n";
