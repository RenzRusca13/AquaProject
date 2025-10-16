<?php
header('Content-Type: application/json');

$conn = new mysqli("localhost", "root", "", "aquabill");

if ($conn->connect_error) {
    echo json_encode(['status' => 'error', 'message' => 'Database connection failed']);
    exit;
}

$residentId = $_GET['resident_id'] ?? '';
if (!$residentId) {
    echo json_encode(['status' => 'error', 'message' => 'Missing resident_id']);
    exit;
}

// Kunin latest bill ng resident, at kung may payment, isama
$sql = "
    SELECT 
        b.id AS bill_id,
        b.coverage_from,
        b.coverage_to,
        b.reading_date,
        b.total AS bill_total,
        r.name AS resident_name,
        r.meter_no,
        ph.paid_at,
        ph.amount
    FROM bills b
    JOIN residents r ON b.resident_id = r.id
    LEFT JOIN payment_history ph ON ph.bill_id = b.id
    WHERE b.resident_id = ?
    ORDER BY b.id DESC
    LIMIT 1
";

$stmt = $conn->prepare($sql);
$stmt->bind_param("i", $residentId);
$stmt->execute();
$result = $stmt->get_result();

if ($row = $result->fetch_assoc()) {
    echo json_encode(['status' => 'success', 'data' => $row]);
} else {
    echo json_encode(['status' => 'error', 'message' => 'No bill found']);
}

$stmt->close();
$conn->close();
