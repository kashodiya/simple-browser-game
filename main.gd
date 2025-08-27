
extends Node2D

var score = 0
var coin_scene = preload("res://coin.tscn")

func _ready():
	randomize()

func _process(_delta):
	$ScoreLabel.text = "Score: " + str(score)

func _on_timer_timeout():
	# Create a new coin at a random position
	var coin = coin_scene.instantiate()
	var viewport_size = get_viewport_rect().size
	var random_x = randf_range(50, viewport_size.x - 50)
	var random_y = randf_range(50, viewport_size.y - 50)
	coin.position = Vector2(random_x, random_y)
	add_child(coin)

func increase_score():
	score += 1
