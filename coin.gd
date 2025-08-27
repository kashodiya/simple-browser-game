

extends StaticBody2D

func _ready():
	# Add a timer to remove the coin after 5 seconds if not collected
	var timer = Timer.new()
	timer.wait_time = 5.0
	timer.one_shot = true
	timer.connect("timeout", Callable(self, "_on_timer_timeout"))
	add_child(timer)
	timer.start()

func _on_timer_timeout():
	queue_free()

