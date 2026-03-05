<?php
require_once 'db.php';
try {
    echo "--- Product Image URLs ---\n";
    $q = $conn->query("SELECT id, name, image_url FROM products LIMIT 5");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
