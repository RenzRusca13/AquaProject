<?php
header('Content-Type: application/json');

// DB connect
$conn = new mysqli('localhost', 'root', '', 'aquabill');
if ($conn->connect_error) {
    echo json_encode(['status' => 'error', 'message' => 'DB connection failed']);
    exit();
}

// Get collector id (pwede rin galing sa $_POST o query param)
$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

$sql = "SELECT id, fullname, email, contact_number, age, status, profile_photo 
        FROM collectors 
        WHERE id = $id LIMIT 1";

$result = $conn->query($sql);

if ($result && $result->num_rows > 0) {
    $row = $result->fetch_assoc();
    echo json_encode(['status' => 'success', 'data' => $row]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'Collector not found']);
}

$conn->close();
?>
