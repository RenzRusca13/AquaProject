<?php
header('Content-Type: application/json');
$conn = new mysqli('localhost','root','','aquabill');
if ($conn->connect_error) {
  echo json_encode(['status'=>'error','message'=>'DB connection failed']);
  exit;
}

$id = isset($_GET['id']) ? intval($_GET['id']) : 0;

$sql = "SELECT ph.id, r.name AS resident_name, ph.amount, ph.paid_at
        FROM payment_history ph
        JOIN residents r ON ph.resident_id = r.id
        WHERE ph.id = $id
        LIMIT 1";

$result = $conn->query($sql);
if ($row = $result->fetch_assoc()) {
  echo json_encode(['status'=>'success','data'=>$row]);
} else {
  echo json_encode(['status'=>'error','message'=>'Receipt not found']);
}
