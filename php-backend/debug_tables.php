<?php
require_once 'db.php';
try {
    echo "--- All Tables ---\n";
    $q = $conn->query("SHOW TABLES");
    print_r($q->fetchAll(PDO::FETCH_ASSOC));
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
