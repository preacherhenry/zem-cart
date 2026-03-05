<?php
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: POST, OPTIONS");
header("Access-Control-Allow-Headers: Content-Type, Authorization, X-Requested-With");
header("Content-Type: application/json; charset=UTF-8");

if ($_SERVER['REQUEST_METHOD'] === 'OPTIONS') {
    http_response_code(200);
    exit();
}

$target_dir = "uploads/";
if (!file_exists($target_dir)) {
    mkdir($target_dir, 0777, true);
}

if ($_SERVER['REQUEST_METHOD'] === 'POST') {
    if (isset($_FILES['image'])) {
        $file = $_FILES['image'];
        $file_extension = strtolower(pathinfo($file['name'], PATHINFO_EXTENSION));
        $allowed_extensions = array("jpg", "jpeg", "png", "gif");

        if (in_array($file_extension, $allowed_extensions)) {
            $new_filename = uniqid() . '.' . $file_extension;
            $target_file = $target_dir . $new_filename;

            if (move_uploaded_file($file['tmp_name'], $target_file)) {
                echo json_encode([
                    "message" => "File uploaded successfully",
                    "url" => $target_file
                ]);
            } else {
                echo json_encode(["error" => "Failed to move uploaded file."]);
            }
        } else {
            echo json_encode(["error" => "Invalid file type. Only JPG, JPEG, PNG, and GIF allowed."]);
        }
    } else {
        echo json_encode(["error" => "No file uploaded."]);
    }
} else {
    echo json_encode(["error" => "Invalid request method."]);
}
?>
