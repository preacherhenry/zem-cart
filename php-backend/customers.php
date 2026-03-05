<?php
require_once 'db.php';

$request_method = $_SERVER["REQUEST_METHOD"];

if ($request_method === 'GET') {
    global $conn;
    try {
        if (!empty($_GET["id"])) {
            $customer_id = intval($_GET["id"]);
            
            // 1. Get Customer Basic Info
            $u_query = "SELECT id, display_name as name, email FROM users WHERE id = ?";
            $u_stmt = $conn->prepare($u_query);
            $u_stmt->execute([$customer_id]);
            $customer = $u_stmt->fetch(PDO::FETCH_ASSOC);
            
            if (!$customer) {
                header("HTTP/1.1 404 Not Found");
                echo json_encode(["error" => "Customer not found"]);
                exit();
            }

            // 2. Get Customer Address Info (latest one)
            $a_query = "SELECT street, city, phone FROM addresses WHERE user_id = ? ORDER BY id DESC LIMIT 1";
            $a_stmt = $conn->prepare($a_query);
            $a_stmt->execute([$customer_id]);
            $address = $a_stmt->fetch(PDO::FETCH_ASSOC);
            $customer['address'] = $address;

            // 3. Get Order History
            $o_query = "SELECT id, total_amount, status, created_at FROM orders WHERE user_id = ? ORDER BY created_at DESC";
            $o_stmt = $conn->prepare($o_query);
            $o_stmt->execute([$customer_id]);
            $customer['orders'] = $o_stmt->fetchAll(PDO::FETCH_ASSOC);

            echo json_encode($customer);
        } else {
            // Query to get all users along with their order counts and total spend
            $query = "SELECT u.id, u.display_name as name, u.email, 
                      COUNT(o.id) as total_orders, 
                      IFNULL(SUM(o.total_amount), 0) as total_spent 
                      FROM users u 
                      LEFT JOIN orders o ON u.id = o.user_id 
                      GROUP BY u.id 
                      ORDER BY total_spent DESC";
            $stmt = $conn->prepare($query);
            $stmt->execute();
            $customers = $stmt->fetchAll(PDO::FETCH_ASSOC);
            echo json_encode($customers);
        }
    } catch (Exception $e) {
        header("HTTP/1.1 500 Internal Server Error");
        echo json_encode(["error" => $e->getMessage()]);
    }
} else {
    header("HTTP/1.0 405 Method Not Allowed");
}
?>
