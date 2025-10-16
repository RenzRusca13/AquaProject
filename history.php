<?php
header('Content-Type: application/json');

$conn = new mysqli('localhost','root','','aquabill');
if ($conn->connect_error) {
  echo json_encode(['status'=>'error','message'=>'DB connection failed']);
  exit;
}

// 🔹 Kunin resident_id mula GET kung meron
$residentId = isset($_GET['resident_id']) ? intval($_GET['resident_id']) : 0;

$sql = "
  SELECT
    ph.id,
    r.name AS resident_name,
    ph.amount,
    ph.paid_at AS date
  FROM payment_history ph
  JOIN residents r ON ph.resident_id = r.id
";

// 🔹 Kung may resident_id (user), filter lang sa kanya
if ($residentId > 0) {
  $sql .= " WHERE ph.resident_id = $residentId";
}

$sql .= " ORDER BY ph.paid_at DESC";

$result = $conn->query($sql);

$data = [];
while ($row = $result->fetch_assoc()) {
  $data[] = $row;
}

echo json_encode(['status'=>'success', 'data'=>$data]);
