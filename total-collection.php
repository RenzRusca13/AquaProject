<?php
header('Content-Type: application/json');

$conn = new mysqli('localhost','root','','aquabill');
if ($conn->connect_error) {
  echo json_encode(['status'=>'error','message'=>'DB connection failed']);
  exit;
}

$sql = "SELECT IFNULL(SUM(amount),0) AS total_collected FROM payment_history";
$result = $conn->query($sql);

if ($row = $result->fetch_assoc()) {
  echo json_encode([
    'status' => 'success',
    'total_collected' => (float)$row['total_collected']
  ]);
} else {
  echo json_encode(['status'=>'error','message'=>'Query failed']);
}
