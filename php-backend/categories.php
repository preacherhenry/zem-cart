<?php
require_once 'db.php';

$request_method = $_SERVER["REQUEST_METHOD"];

switch($request_method) {
    case 'GET':
        if(!empty($_GET["id"])) {
            getCategory(intval($_GET["id"]));
        } else if(!empty($_GET["name"])) {
            checkCategoryName($_GET["name"], $_GET["excludeId"] ?? null);
        } else if(isset($_GET["action"]) && $_GET["action"] === "hasProducts") {
            hasProducts($_GET["name"]);
        } else {
            getCategories($_GET["status"] ?? null);
        }
        break;
    case 'POST':
        addCategory();
        break;
    case 'PUT':
        if(!empty($_GET["id"])) {
            updateCategory(intval($_GET["id"]));
        }
        break;
    case 'DELETE':
        if(!empty($_GET["id"])) {
            deleteCategory(intval($_GET["id"]));
        }
        break;
    default:
        header("HTTP/1.0 405 Method Not Allowed");
        break;
}

function getCategories($status = null) {
    global $conn;
    $query = "SELECT * FROM categories";
    if ($status) $query .= " WHERE status = ?";
    $query .= " ORDER BY name ASC";
    $stmt = $conn->prepare($query);
    if ($status) $stmt->execute([$status]);
    else $stmt->execute();
    echo json_encode($stmt->fetchAll(PDO::FETCH_ASSOC));
}

function getCategory($id) {
    global $conn;
    $query = "SELECT * FROM categories WHERE id = ? LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->execute([$id]);
    echo json_encode($stmt->fetch(PDO::FETCH_ASSOC));
}

function checkCategoryName($name, $excludeId = null) {
    global $conn;
    $query = "SELECT id FROM categories WHERE name = ?";
    if ($excludeId) $query .= " AND id != ?";
    $stmt = $conn->prepare($query);
    if ($excludeId) $stmt->execute([$name, $excludeId]);
    else $stmt->execute([$name]);
    echo json_encode(["unique" => $stmt->rowCount() === 0]);
}

function hasProducts($category_name) {
    global $conn;
    $query = "SELECT p.id FROM products p JOIN categories c ON p.category_id = c.id WHERE c.name = ? LIMIT 1";
    $stmt = $conn->prepare($query);
    $stmt->execute([$category_name]);
    echo json_encode(["hasProducts" => $stmt->rowCount() > 0]);
}

function addCategory() {
    global $conn;
    try {
        $data = json_decode(file_get_contents("php://input"));
        if(!$data) throw new Exception("Invalid JSON data");
        
        $query = "INSERT INTO categories (name, description, slug, status, image_url) VALUES (?, ?, ?, ?, ?)";
        $stmt = $conn->prepare($query);
        if($stmt->execute([
            $data->name, 
            $data->description ?? '', 
            $data->slug ?? '', 
            $data->status ?? 'active',
            $data->image_url ?? ''
        ])) {
            echo json_encode(["message" => "Category created", "id" => $conn->lastInsertId()]);
        } else {
            throw new Exception("Failed to create category");
        }
    } catch (Exception $e) {
        header("HTTP/1.1 500 Internal Server Error");
        echo json_encode(["error" => $e->getMessage()]);
    }
}

function updateCategory($id) {
    global $conn;
    try {
        $data = json_decode(file_get_contents("php://input"));
        if(!$data) throw new Exception("Invalid JSON data");

        $query = "UPDATE categories SET name=?, description=?, slug=?, status=?, image_url=? WHERE id=?";
        $stmt = $conn->prepare($query);
        if($stmt->execute([
            $data->name, 
            $data->description, 
            $data->slug, 
            $data->status, 
            $data->image_url ?? '',
            $id
        ])) {
            echo json_encode(["message" => "Category updated"]);
        } else {
            throw new Exception("Failed to update category");
        }
    } catch (Exception $e) {
        header("HTTP/1.1 500 Internal Server Error");
        echo json_encode(["error" => $e->getMessage()]);
    }
}

function deleteCategory($id) {
    global $conn;
    $query = "DELETE FROM categories WHERE id = ?";
    $stmt = $conn->prepare($query);
    if($stmt->execute([$id])) {
        echo json_encode(["message" => "Category deleted"]);
    } else {
        echo json_encode(["error" => "Failed to delete category"]);
    }
}
?>
