<?php
header('Content-Type: application/json');
$conn = new mysqli('localhost', 'root', '', 'aquabill');

if ($conn->connect_error) {
  echo json_encode(['status' => 'error', 'message' => 'DB connection failed']);
  exit;
}

$sql = "SELECT rate FROM water_rate ORDER BY updated_at DESC LIMIT 1";
$result = $conn->query($sql);

if ($result && $row = $result->fetch_assoc()) {
  echo json_encode(['status' => 'success', 'rate' => (float)$row['rate']]);
} else {
  echo json_encode(['status' => 'error', 'message' => 'Rate not found']);
}
