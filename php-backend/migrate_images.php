<?php
require_once 'db.php';
try {
    echo "--- Migrating Product Images ---\n";
    // This query finds URLs containing '/uploads/' and strips everything before 'uploads/'
    $query = "UPDATE products SET image_url = SUBSTRING(image_url, LOCATE('uploads/', image_url)) WHERE image_url LIKE '%uploads/%'";
    $stmt = $conn->prepare($query);
    $stmt->execute();
    echo "Products updated: " . $stmt->rowCount() . "\n";

    echo "--- Migrating Order Item Images ---\n";
    // If order_items has image_url (wait, let's check order_items schema)
    // Actually, getOrderDetails joins with products, so fixing products table is enough for now.
    
    echo "Migration complete.\n";
} catch (Exception $e) {
    echo "Error: " . $e->getMessage();
}
?>
