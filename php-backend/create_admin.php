<?php
require_once 'db.php';

$email = 'admin@zedcart.com';
$password = 'zedadmin123';
$display_name = 'Zed Admin';
$hashed_password = password_hash($password, PASSWORD_DEFAULT);

try {
    // Check if user already exists
    $check_query = "SELECT id FROM users WHERE email = ?";
    $check_stmt = $conn->prepare($check_query);
    $check_stmt->execute([$email]);
    $existing = $check_stmt->fetch();

    if ($existing) {
        // Update existing user to admin with new password
        $query = "UPDATE users SET password = ?, role = 'admin', display_name = ? WHERE email = ?";
        $stmt = $conn->prepare($query);
        $stmt->execute([$hashed_password, $display_name, $email]);
        echo json_encode(["message" => "Admin user updated successfully", "email" => $email, "password" => $password]);
    } else {
        // Create new admin user
        $query = "INSERT INTO users (email, password, display_name, role) VALUES (?, ?, ?, 'admin')";
        $stmt = $conn->prepare($query);
        $stmt->execute([$email, $hashed_password, $display_name]);
        echo json_encode(["message" => "Admin user created successfully", "email" => $email, "password" => $password]);
    }
} catch (PDOException $e) {
    http_response_code(500);
    echo json_encode(["error" => "Database error: " . $e->getMessage()]);
}
?>
