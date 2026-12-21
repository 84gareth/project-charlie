extends SceneTree
# Turns a photo a quarter turn: for phone photos whose hidden "turn me"
# note Godot ignores, so it loads them sideways.
#   Godot --headless --path tools/image-fix --script res://rotate.gd -- <in> <out.jpg> cw|ccw
func _initialize() -> void:
	var a := OS.get_cmdline_user_args()
	var img := Image.load_from_file(a[0])
	img.rotate_90(CLOCKWISE if a[2] == "cw" else COUNTERCLOCKWISE)
	img.save_jpg(a[1], 0.92)
	quit()
