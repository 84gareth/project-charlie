// The joystick never sticks, even if the iPad doesn't say a thumb has gone
// (it happens when one slides off the edge of the screen).
import { test, assert } from "../framework.js";
import { createInput } from "../../js/input.js";

function setUp() {
  const canvas = document.createElement("canvas");
  canvas.style.cssText = "position:fixed;left:0;top:0;width:1024px;height:768px;opacity:0";
  document.body.append(canvas);
  const input = createInput(canvas, () => true);
  const send = (to, type, id, x, isPrimary = true) => to.dispatchEvent(new PointerEvent(type, { pointerId: id, pointerType: "touch", isPrimary, clientX: x, clientY: 300, bubbles: true }));
  const walking = () => Math.hypot(input.direction().x, input.direction().y) > 0.5;
  const push = (id = 1) => { send(canvas, "pointerdown", id, 200); send(canvas, "pointermove", id, 100); assert.ok(walking(), "walking"); };
  return { canvas, input, send, walking, push };
}

test("a thumb lifted anywhere on the page lets go of the stick", () => {
  for (const type of ["pointerup", "pointercancel"]) {
    const t = setUp();
    t.push();
    t.send(document.body, type, 1, 5);
    assert.notOk(t.walking(), type);
    t.canvas.remove();
  }
});

test("the thumb's lift never came: no fingers left, or leaving the game, lets go", () => {
  for (const [where, type] of [[window, "touchend"], [window, "touchcancel"], [window, "blur"], [document, "visibilitychange"]]) {
    const t = setUp();
    t.push();
    const e = new Event(type);
    e.touches = [];
    where.dispatchEvent(e);
    assert.notOk(t.walking(), type);
    t.canvas.remove();
  }
});

test("the thumb's lift never came: the next thumb takes over the stick", () => {
  const t = setUp();
  t.push(1);
  t.send(t.canvas, "pointerdown", 2, 300);
  assert.notOk(t.walking(), "a fresh stick");
  t.send(t.canvas, "pointermove", 2, 400);
  assert.gt(t.input.direction().x, 0.5);
  t.send(t.canvas, "pointerup", 2, 400);
  assert.notOk(t.walking());
  t.canvas.remove();
});

test("a second finger doesn't take the stick from a thumb that's still there", () => {
  const t = setUp();
  t.push(1);
  t.send(t.canvas, "pointerdown", 2, 400, false);
  t.send(t.canvas, "pointerup", 2, 400, false);
  assert.ok(t.walking());
  t.canvas.remove();
});
