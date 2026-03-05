<?php
require_once 'db.php';

$request_method = $_SERVER["REQUEST_METHOD"];
$data = json_decode(file_get_contents("php://input"));

switch($request_method) {
    case 'POST':
        placeOrder($data);
        break;
    case 'PUT':
        if(!empty($_GET["order_id"]) && !empty($data->status)) {
            updateOrderStatus(intval($_GET["order_id"]), $data->status);
        } else {
            echo json_encode(["error" => "Missing order_id or status"]);
        }
        break;
    case 'GET':
        try {
            if(!empty($_GET["user_id"])) {
                getUserOrders(intval($_GET["user_id"]));
            } else if(!empty($_GET["order_id"])) {
                getOrderDetails(intval($_GET["order_id"]));
            } else {
                getAllOrders();
            }
        } catch (Exception $e) {
            header("HTTP/1.1 500 Internal Server Error");
            echo json_encode(["error" => $e->getMessage()]);
        }
        break;
    default:
        header("HTTP/1.0 405 Method Not Allowed");
        break;
}

function placeOrder($data) {
    global $conn;
    if(!empty($data->user_id) && !empty($data->items) && !empty($data->total_amount)) {
        try {
            $conn->beginTransaction();

            // 0. Handle address if provided as object
            $address_id = $data->address_id ?? null;
            if (!empty($data->address) && is_object($data->address)) {
                $addr_query = "INSERT INTO addresses (user_id, street, city, phone) VALUES (?, ?, ?, ?)";
                $addr_stmt = $conn->prepare($addr_query);
                $addr_stmt->execute([
                    $data->user_id, 
                    $data->address->street ?? '', 
                    $data->address->city ?? '', 
                    $data->address->phone ?? ''
                ]);
                $address_id = $conn->lastInsertId();
            }

            // 1. Insert order
            $query = "INSERT INTO orders (user_id, total_amount, status, address_id) VALUES (?, ?, 'pending', ?)";
            $stmt = $conn->prepare($query);
            $stmt->execute([$data->user_id, $data->total_amount, $address_id]);
            $order_id = $conn->lastInsertId();

            // 2. Insert items
            $item_query = "INSERT INTO order_items (order_id, product_id, quantity, price) VALUES (?, ?, ?, ?)";
            $item_stmt = $conn->prepare($item_query);
            
            foreach($data->items as $item) {
                // Ensure we use the correct product ID field (item->id from mobile)
                $prod_id = $item->id ?? $item->product_id;
                $item_stmt->execute([$order_id, $prod_id, $item->quantity, $item->price]);
                
                // 3. Update stock
                $stock_query = "UPDATE products SET stock = stock - ? WHERE id = ?";
                $stock_stmt = $conn->prepare($stock_query);
                $stock_stmt->execute([$item->quantity, $prod_id]);
            }

            $conn->commit();
            echo json_encode(["message" => "Order placed successfully", "order_id" => $order_id]);
        } catch (Exception $e) {
            $conn->rollBack();
            echo json_encode(["error" => "Order failed: " . $e->getMessage()]);
        }
    } else {
        echo json_encode(["error" => "Incomplete order data"]);
    }
}

function getUserOrders($user_id) {
    global $conn;
    $query = "SELECT o.*, (SELECT COUNT(*) FROM order_items WHERE order_id = o.id) as item_count 
              FROM orders o 
              WHERE o.user_id = ? 
              ORDER BY o.created_at DESC";
    $stmt = $conn->prepare($query);
    $stmt->execute([$user_id]);
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($orders);
}

function getOrderDetails($order_id) {
    global $conn;
    $query = "SELECT o.*, oi.product_id, oi.quantity, oi.price, p.name as product_name, p.image_url,
              u.email as user_email, u.display_name as customer_name,
              a.street, a.city, a.phone as shipping_phone
              FROM orders o 
              JOIN order_items oi ON o.id = oi.order_id 
              JOIN products p ON oi.product_id = p.id 
              LEFT JOIN users u ON o.user_id = u.id
              LEFT JOIN addresses a ON o.address_id = a.id
              WHERE o.id = ?";
    $stmt = $conn->prepare($query);
    $stmt->execute([$order_id]);
    $details = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($details);
}

function getAllOrders() {
    global $conn;
    $query = "SELECT o.*, u.email as user_email 
              FROM orders o 
              LEFT JOIN users u ON o.user_id = u.id 
              ORDER BY o.created_at DESC";
    $stmt = $conn->prepare($query);
    $stmt->execute();
    $orders = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($orders);
}

function updateOrderStatus($id, $status) {
    global $conn;
    try {
        $query = "UPDATE orders SET status = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ?";
        $stmt = $conn->prepare($query);
        $stmt->execute([$status, $id]);
        echo json_encode(["message" => "Order updated successfully"]);
    } catch (Exception $e) {
        echo json_encode(["error" => $e->getMessage()]);
    }
}
?>
