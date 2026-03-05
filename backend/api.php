<?php
header("Content-Type: application/json");
header("Access-Control-Allow-Origin: *");
header("Access-Control-Allow-Methods: GET, POST, PUT, DELETE");
header("Access-Control-Allow-Headers: Content-Type");

$conn = new mysqli("localhost", "root", "", "todoapp");

if ($conn->connect_error) {
    die(json_encode(["error" => "DB Connection Failed"]));
}

$method = $_SERVER['REQUEST_METHOD'];
$data = json_decode(file_get_contents("php://input"), true);

switch($method) {
    case "GET":
        $result = $conn->query("SELECT * FROM tasks ORDER BY id DESC");
        $tasks = [];
        while($row = $result->fetch_assoc()) {
            $tasks[] = $row;
        }
        echo json_encode($tasks);
        break;

    case "POST":
        $text = $conn->real_escape_string($data['text']);
        $conn->query("INSERT INTO tasks (text, completed) VALUES ('$text', 0)");
        echo json_encode(["message"=>"Task Added"]);
        break;

    case "PUT":
        $id = (int)$data['id'];
        $text = $conn->real_escape_string($data['text']);
        $completed = (int)$data['completed'];
        $conn->query("UPDATE tasks SET text='$text', completed=$completed WHERE id=$id");
        echo json_encode(["message"=>"Task Updated"]);
        break;

    case "DELETE":
        $id = (int)$data['id'];
        $conn->query("DELETE FROM tasks WHERE id=$id");
        echo json_encode(["message"=>"Task Deleted"]);
        break;
}
?>
