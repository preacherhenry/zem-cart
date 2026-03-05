<?php
require_once 'db.php';
try {
    echo "--- Addresses Table Columns ---\n";
    $q = $conn->query("DESCRIBE addresses");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));

    echo "\n--- Sample Address ---\n";
    $q = $conn->query("SELECT * FROM addresses LIMIT 1");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
