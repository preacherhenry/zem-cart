<?php
require_once 'db.php';

$data = json_decode(file_get_contents("php://input"));
$action = isset($_GET['action']) ? $_GET['action'] : '';

switch($action) {
    case 'register':
        registerUser($data);
        break;
    case 'login':
        loginUser($data);
        break;
    default:
        echo json_encode(["error" => "Invalid action"]);
        break;
}

function registerUser($data) {
    global $conn;
    if(!empty($data->email) && !empty($data->password)) {
        $hashed_password = password_hash($data->password, PASSWORD_DEFAULT);
        $query = "INSERT INTO users (email, password, display_name) VALUES (?, ?, ?)";
        $stmt = $conn->prepare($query);
        try {
            if($stmt->execute([$data->email, $hashed_password, $data->display_name ?? ''])) {
                echo json_encode(["message" => "User registered successfully", "id" => $conn->lastInsertId()]);
            } else {
                echo json_encode(["error" => "Registration failed"]);
            }
        } catch (PDOException $e) {
            echo json_encode(["error" => "Email already exists or database error"]);
        }
    } else {
        echo json_encode(["error" => "Missing email or password"]);
    }
}

function loginUser($data) {
    global $conn;
    if(!empty($data->email) && !empty($data->password)) {
        $query = "SELECT * FROM users WHERE email = ? LIMIT 0,1";
        $stmt = $conn->prepare($query);
        $stmt->execute([$data->email]);
        $user = $stmt->fetch(PDO::FETCH_ASSOC);

        if($user && password_verify($data->password, $user['password'])) {
            if($user['role'] !== 'admin') {
                echo json_encode(["error" => "Access denied. Admin accounts only."]);
                return;
            }
            unset($user['password']); // Don't send password back
            echo json_encode(["message" => "Login successful", "user" => $user]);
        } else {
            echo json_encode(["error" => "Invalid email or password"]);
        }
    } else {
        echo json_encode(["error" => "Missing email or password"]);
    }
}
?>
