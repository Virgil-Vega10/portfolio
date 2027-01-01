<?php
// Receives the contact form on the live site, and the tribes that people suggest on the games site, and emails them. It runs on the cPanel hosting only:
// the production workflow puts it next to the built site. This file is public: no passwords in it.
declare(strict_types=1);

const TO = 'virgil@virgilv.com'; // has to be a mailbox on this hosting, as it is also the sender
const PER_HOUR = 5; // messages from one address

function answer(int $status, string $text): never
{
    http_response_code($status);
    header('Cache-Control: no-store');
    header('X-Content-Type-Options: nosniff');
    if (str_contains($_SERVER['HTTP_ACCEPT'] ?? '', 'application/json')) {
        header('Content-Type: application/json');
        echo json_encode(['ok' => $status < 400, 'message' => $text]);
    } else {
        header('Content-Type: text/plain; charset=utf-8');
        echo $text;
    }
    exit;
}

function field(string $name, int $longest): string
{
    $value = $_POST[$name] ?? '';
    $value = is_string($value) ? trim($value) : '';
    // Not empty, not too long, and readable as text.
    if (!preg_match("/\\A.{1,$longest}\\z/su", $value)) answer(422, "Please check your $name.");
    return $value;
}

if (($_SERVER['REQUEST_METHOD'] ?? '') !== 'POST') {
    header('Allow: POST');
    answer(405, 'This address only takes messages from the contact form.');
}
// Only from this website's own pages.
$origin = parse_url($_SERVER['HTTP_ORIGIN'] ?? '');
if (!empty($origin['host'])) {
    $from = $origin['host'] . (isset($origin['port']) ? ':' . $origin['port'] : '');
    if (strcasecmp($from, $_SERVER['HTTP_HOST'] ?? '') !== 0) answer(403, 'Please use the form on the website.');
}
// Only bots fill this one in. They are told that it worked.
if (($_POST['_gotcha'] ?? '') !== '') answer(200, 'Thank you.');

// Line breaks would let someone add their own headers to the email.
$name = preg_replace('/[\x00-\x1F\x7F]+/', ' ', field('name', 100));
$email = filter_var(field('email', 200), FILTER_VALIDATE_EMAIL);
if (!$email) answer(422, 'Please check your email.');
$message = str_replace("\n", "\r\n", str_replace(["\r\n", "\r"], "\n", field('message', 5000)));

// Remembers when this address last wrote, by a code that does not show the address.
$log = fopen(sys_get_temp_dir() . '/contact-' . hash('sha256', __DIR__ . ($_SERVER['REMOTE_ADDR'] ?? '')), 'c+');
if ($log && flock($log, LOCK_EX)) {
    $recent = array_filter(explode(' ', (string) stream_get_contents($log)), fn ($time) => (int) $time > time() - 3600);
    if (count($recent) >= PER_HOUR) answer(429, 'That is a lot of messages. Please try again later.');
    ftruncate($log, 0);
    rewind($log);
    fwrite($log, implode(' ', [...$recent, time()]));
    fclose($log);
}

// The games site sends suggestions for tribes with the same script.
$subject = ($_POST['about'] ?? '') === 'tribe' ? 'Tribe suggestion' : 'Website message';
$sent = mail(
    TO,
    '=?UTF-8?B?' . base64_encode("$subject from $name") . '?=',
    chunk_split(base64_encode("$message\r\n\r\n$name\r\n$email\r\n")),
    [
        'From' => 'Portfolio <' . TO . '>',
        'Reply-To' => $email,
        'MIME-Version' => '1.0',
        'Content-Type' => 'text/plain; charset=UTF-8',
        'Content-Transfer-Encoding' => 'base64',
    ],
    '-f' . TO,
);
$sent ? answer(200, 'Thank you.') : answer(500, 'The message could not be sent.');
