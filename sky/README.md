# The sky over Palo Alto

[Dark theme](https://sahirsharma.com/github/?theme=dark&v=2) · [Light theme](https://sahirsharma.com/github/?theme=light&v=2)

The image uses one clock for everyone. PHP calculates sunrise, sunset and civil twilight for Palo Alto in `America/Los_Angeles`. It places the sun along a stylized arc and switches to a crescent at night. Seasonal details include winter snowcaps, spring petals, summer fireflies and autumn leaves.

[NOAA's Aviation Weather Center](https://aviationweather.gov/data/api/) supplies public airport reports. The renderer prefers Palo Alto (KPAO) and falls back to Moffett Field (KNUQ) when needed. Reports older than 75 minutes are ignored. Without a recent observation the scene still tracks local time. Airport conditions can differ from those in other parts of town.

One light on the far shore represents one week on the [public contribution calendar](https://github.com/SahirSSharma). Brighter lights mean more contributions. The renderer reads public totals without a token or access to private repositories.

The server checks weather at most once every five minutes on successful requests and refreshes weekly totals hourly. GitHub caches the image. An open profile keeps its current scene until the image reloads. All motion is CSS and respects reduced motion.

## Check the artwork

From the repository root, run `node sky/scene.mjs` to build the four SVG templates. Then run `php sky/test.php` with PHP 8.2 or later and the DOM extension. The tests use synthetic data and require no network. The server entry point also uses cURL and a writable cache location outside the document root.
