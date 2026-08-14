<?php
/**
 * Ledger PHP REST API Gateway (PDO + MySQL)
 */
header('Content-Type: application/json; charset=utf-8');
header('Access-Control-Allow-Origin: *');
header('Access-Control-Allow-Methods: GET, POST, PUT, DELETE, OPTIONS');
header('Access-Control-Allow-Headers: Content-Type, Authorization');

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit;
}

$host = getenv('DB_HOST') ?: '127.0.0.1';
$db   = getenv('DB_NAME') ?: 'ledger_db';
$user = getenv('DB_USER') ?: 'root';
$pass = getenv('DB_PASS') ?: '';
$charset = 'utf8mb4';

$dsn = "mysql:host=$host;dbname=$db;charset=$charset";
$options = [
    PDO::ATTR_ERRMODE            => PDO::ERRMODE_EXCEPTION,
    PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
    PDO::ATTR_EMULATE_PREPARES   => false,
];

try {
    $pdo = new PDO($dsn, $user, $pass, $options);
} catch (\PDOException $e) {
    // If DB connection fails, output JSON error
    http_response_code(500);
    echo json_encode(['error' => 'Database connection failed: ' . $e->getMessage()]);
    exit;
}

$request_uri = $_SERVER['REQUEST_URI'];
$method = $_SERVER['REQUEST_METHOD'];
$path = parse_url($request_uri, PHP_URL_PATH);
$path_parts = explode('/', trim($path, '/'));
$endpoint = end($path_parts);
$input = json_decode(file_get_contents('php://input'), true) ?? [];

switch ($endpoint) {
    case 'state':
        if ($method === 'GET') {
            $sales = $pdo->query("SELECT * FROM sales ORDER BY date DESC, created_at DESC")->fetchAll();
            $expenses = $pdo->query("SELECT * FROM expenses ORDER BY date DESC, created_at DESC")->fetchAll();
            $budgets = $pdo->query("SELECT * FROM budgets")->fetchAll();
            $goal = $pdo->query("SELECT * FROM goals LIMIT 1")->fetch() ?: ['monthly_target' => 35000, 'currency' => 'USD'];
            echo json_encode([
                'sales' => $sales,
                'expenses' => $expenses,
                'budgets' => $budgets,
                'goal' => ['monthlyTarget' => floatval($goal['monthly_target'] ?? 35000), 'currency' => $goal['currency'] ?? 'USD']
            ]);
        }
        break;

    case 'sales':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM sales ORDER BY date DESC, created_at DESC");
            echo json_encode($stmt->fetchAll());
        } elseif ($method === 'POST') {
            $id = 's-' . round(microtime(true) * 1000);
            $stmt = $pdo->prepare("INSERT INTO sales (id, user_id, title, amount, category, client, date, notes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $id,
                'demo-user',
                $input['title'] ?? 'Untitled Sale',
                floatval($input['amount'] ?? 0),
                $input['category'] ?? 'General Sales',
                $input['client'] ?? 'Direct Customer',
                $input['date'] ?? date('Y-m-d'),
                $input['notes'] ?? ''
            ]);
            http_response_code(201);
            echo json_encode(['success' => true, 'sale' => array_merge($input, ['id' => $id])]);
        }
        break;

    case 'expenses':
        if ($method === 'GET') {
            $stmt = $pdo->query("SELECT * FROM expenses ORDER BY date DESC, created_at DESC");
            echo json_encode($stmt->fetchAll());
        } elseif ($method === 'POST') {
            $id = 'e-' . round(microtime(true) * 1000);
            $stmt = $pdo->prepare("INSERT INTO expenses (id, user_id, title, amount, category, vendor, payment_method, date) VALUES (?, ?, ?, ?, ?, ?, ?, ?)");
            $stmt->execute([
                $id,
                'demo-user',
                $input['title'] ?? 'Untitled Expense',
                floatval($input['amount'] ?? 0),
                $input['category'] ?? 'Miscellaneous',
                $input['vendor'] ?? 'Direct Vendor',
                $input['paymentMethod'] ?? 'Corporate Card',
                $input['date'] ?? date('Y-m-d')
            ]);
            http_response_code(201);
            echo json_encode(['success' => true, 'expense' => array_merge($input, ['id' => $id])]);
        }
        break;

    case 'health':
        echo json_encode(['status' => 'online', 'backend' => 'PHP PDO MySQL', 'timestamp' => date('c')]);
        break;

    default:
        http_response_code(404);
        echo json_encode(['error' => 'Endpoint not found']);
        break;
}
?>
