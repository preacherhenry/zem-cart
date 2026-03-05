<?php
require_once 'db.php';
try {
    echo "--- Orders Table Columns ---\n";
    $q = $conn->query("DESCRIBE orders");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));

    echo "\n--- Recent Orders ---\n";
    $q = $conn->query("SELECT * FROM orders ORDER BY id DESC LIMIT 2");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
