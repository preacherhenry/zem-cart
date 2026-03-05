<?php
require_once 'db.php';

$request_method = $_SERVER["REQUEST_METHOD"];

switch($request_method) {
    case 'GET':
        if(!empty($_GET["id"])) {
            $id = intval($_GET["id"]);
            getProduct($id);
        } else if(!empty($_GET["category"])) {
            getProductsByCategory($_GET["category"]);
        } else if(!empty($_GET["action"]) && $_GET["action"] === "stats") {
            getProductStats();
        } else {
            getProducts();
        }
        break;
    case 'POST':
        addProduct();
        break;
    case 'PUT':
        if(!empty($_GET["id"])) {
            $id = intval($_GET["id"]);
            updateProduct($id);
        }
        break;
    case 'DELETE':
        if(!empty($_GET["id"])) {
            $id = intval($_GET["id"]);
            deleteProduct($id);
        }
        break;
    default:
        header("HTTP/1.0 405 Method Not Allowed");
        break;
}

function getProducts() {
    global $conn;
    $query = "SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id ORDER BY p.created_at DESC";
    $stmt = $conn->prepare($query);
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($products);
}

function getProduct($id) {
    global $conn;
    $query = "SELECT p.*, c.name as category_name FROM products p LEFT JOIN categories c ON p.category_id = c.id WHERE p.id = ? LIMIT 0,1";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(1, $id);
    $stmt->execute();
    $product = $stmt->fetch(PDO::FETCH_ASSOC);
    echo json_encode($product);
}

function getProductsByCategory($category_name) {
    global $conn;
    if ($category_name === 'All') {
        getProducts();
        return;
    }
    $query = "SELECT p.*, c.name as category_name FROM products p JOIN categories c ON p.category_id = c.id WHERE c.name = ? ORDER BY p.created_at DESC";
    $stmt = $conn->prepare($query);
    $stmt->bindParam(1, $category_name);
    $stmt->execute();
    $products = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($products);
}

function addProduct() {
    global $conn;
    try {
        $data = json_decode(file_get_contents("php://input"));
        if(!$data) {
            throw new Exception("Invalid JSON data received");
        }
        if(!empty($data->name) && !empty($data->price)) {
            $query = "INSERT INTO products (name, description, price, stock, category_id, image_url) VALUES (?, ?, ?, ?, ?, ?)";
            $stmt = $conn->prepare($query);
            if($stmt->execute([$data->name, $data->description, $data->price, $data->stock, $data->category_id, $data->image_url])) {
                echo json_encode(["message" => "Product added successfully", "id" => $conn->lastInsertId()]);
            } else {
                throw new Exception("Failed to execute product insertion");
            }
        } else {
            echo json_encode(["error" => "Incomplete data. Name and Price are required."]);
        }
    } catch (Exception $e) {
        header("HTTP/1.1 500 Internal Server Error");
        echo json_encode(["error" => $e->getMessage()]);
    }
}

function updateProduct($id) {
    global $conn;
    try {
        $data = json_decode(file_get_contents("php://input"));
        if(!$data) {
            throw new Exception("Invalid JSON data received");
        }
        if(!empty($data->name) && !empty($data->price)) {
            $query = "UPDATE products SET name=?, description=?, price=?, stock=?, category_id=?, image_url=? WHERE id=?";
            $stmt = $conn->prepare($query);
            if($stmt->execute([$data->name, $data->description, $data->price, $data->stock, $data->category_id, $data->image_url, $id])) {
                echo json_encode(["message" => "Product updated successfully"]);
            } else {
                throw new Exception("Failed to update product");
            }
        } else {
            echo json_encode(["error" => "Incomplete data. Name and Price are required."]);
        }
    } catch (Exception $e) {
        header("HTTP/1.1 500 Internal Server Error");
        echo json_encode(["error" => $e->getMessage()]);
    }
}

function deleteProduct($id) {
    global $conn;
    $query = "DELETE FROM products WHERE id = ?";
    $stmt = $conn->prepare($query);
    if($stmt->execute([$id])) {
        echo json_encode(["message" => "Product deleted successfully"]);
    } else {
        echo json_encode(["error" => "Failed to delete product"]);
    }
}
function getProductStats() {
    global $conn;
    $query = "SELECT p.id, p.name, p.image_url, SUM(oi.quantity) as total_sold 
              FROM products p 
              JOIN order_items oi ON p.id = oi.product_id 
              GROUP BY p.id 
              ORDER BY total_sold DESC 
              LIMIT 5";
    $stmt = $conn->prepare($query);
    $stmt->execute();
    $stats = $stmt->fetchAll(PDO::FETCH_ASSOC);
    echo json_encode($stats);
}
?>
