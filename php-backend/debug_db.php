<?php
require_once 'db.php';
try {
    echo "--- Users Table Columns ---\n";
    $q = $conn->query("DESCRIBE users");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));

    echo "\n--- Users Table Count ---\n";
    $q = $conn->query("SELECT COUNT(*) as count FROM users");
    print_r($q->fetch(PDO::FETCH_ASSOC));

    echo "\n--- Customers.php Test ---\n";
    $query = "SELECT u.id, u.display_name as name, u.email, u.created_at, 
              COUNT(o.id) as total_orders, 
              IFNULL(SUM(o.total_amount), 0) as total_spent 
              FROM users u 
              LEFT JOIN orders o ON u.id = o.user_id 
              GROUP BY u.id 
              ORDER BY total_spent DESC";
    try {
        $stmt = $conn->prepare($query);
        $stmt->execute();
        $res = $stmt->fetchAll(PDO::FETCH_ASSOC);
        echo "Success! Count: " . count($res) . "\n";
        print_r($res);
    } catch (Exception $e) {
        echo "Error: " . $e->getMessage() . "\n";
    }
} catch (Exception $e) {
    echo "General Error: " . $e->getMessage();
}
?>
