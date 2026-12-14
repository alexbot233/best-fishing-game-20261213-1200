export function createInputState(canvas) {
  return {
    mouseX: 640,
    mouseY: 300,
    isPointerDown: false,
    justPressedSpace: false,
    justPressedAction: false,
    justClicked: false,
    justPressedSell: false,
    justPressedBuyRod: false,
    justPressedBuyLine: false,
    justPressedBuyReel: false,
    justPressedMute: false,
    justPressedLurePrev: false,
    justPressedLureNext: false,
    justPressedEsc: false,
    keysDown: new Set(),
  };
}

export function bindInput(canvas, input) {
  const onMove = (ev) => {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    input.mouseX = (ev.clientX - rect.left) * sx;
    input.mouseY = (ev.clientY - rect.top) * sy;
  };
  const onDown = (ev) => { input.isPointerDown = true; input.justClicked = true; onMove(ev); };
  const onUp = () => { input.isPointerDown = false; };
  const onKeyDown = (ev) => {
    const key = ev.key.toLowerCase();
    if (!input.keysDown.has(key)) {
      if (key === " ") input.justPressedSpace = true;
      if (key === "enter" || key === "e") input.justPressedAction = true;
      if (key === "1") input.justPressedSell = true;
      if (key === "2") input.justPressedBuyRod = true;
      if (key === "3") input.justPressedBuyLine = true;
      if (key === "4") input.justPressedBuyReel = true;
      if (key === "m") input.justPressedMute = true;
      if (key === "q") input.justPressedLurePrev = true;
      if (key === "r") input.justPressedLureNext = true;
      if (key === "escape") input.justPressedEsc = true;
    }
    input.keysDown.add(key);
    if ([" ", "arrowleft", "arrowright", "a", "d", "w", "s", "q", "r", "t", "l", "b", "escape"].includes(key)) ev.preventDefault();
  };
  const onKeyUp = (ev) => { input.keysDown.delete(ev.key.toLowerCase()); };

  canvas.addEventListener("mousemove", onMove);
  canvas.addEventListener("mousedown", onDown);
  window.addEventListener("mouseup", onUp);
  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  return () => {
    canvas.removeEventListener("mousemove", onMove);
    canvas.removeEventListener("mousedown", onDown);
    window.removeEventListener("mouseup", onUp);
    window.removeEventListener("keydown", onKeyDown);
    window.removeEventListener("keyup", onKeyUp);
  };
}

export function consumeInputEdges(input) {
  const out = {
    space: input.justPressedSpace,
    action: input.justPressedAction,
    click: input.justClicked,
    left: input.keysDown.has("a") || input.keysDown.has("arrowleft"),
    right: input.keysDown.has("d") || input.keysDown.has("arrowright"),
    wait: input.keysDown.has("t") && !input._tDown,
    log: input.keysDown.has("l") && !input._lDown,
    shop: input.keysDown.has("b") && !input._bDown,
    mute: input.justPressedMute,
    esc: input.justPressedEsc,
    sell: input.justPressedSell,
    buyRod: input.justPressedBuyRod,
    buyLine: input.justPressedBuyLine,
    buyReel: input.justPressedBuyReel,
    lurePrev: input.justPressedLurePrev,
    lureNext: input.justPressedLureNext,
  };
  input._tDown = input.keysDown.has("t");
  input._lDown = input.keysDown.has("l");
  input._bDown = input.keysDown.has("b");
  input.justPressedSpace = false;
  input.justPressedAction = false;
  input.justClicked = false;
  input.justPressedSell = false;
  input.justPressedBuyRod = false;
  input.justPressedBuyLine = false;
  input.justPressedBuyReel = false;
  input.justPressedMute = false;
  input.justPressedLurePrev = false;
  input.justPressedLureNext = false;
  input.justPressedEsc = false;
  return out;
}
