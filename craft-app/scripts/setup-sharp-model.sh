#!/usr/bin/env bash
# Builds the SHARP ONNX model that photo-splat uploads run on, into public/models/
# (git-ignored, ~2.6 GB). Needs uv, plus clones of apple/ml-sharp and
# bring-shrubbery/ml-sharp-web next to craft-ui in ~/Documents (override below).
# Apple's weights are research-use only: see ml-sharp/LICENSE_MODEL.
set -euo pipefail

SHARP_REPO="${SHARP_REPO:-$HOME/Documents/ml-sharp}"
SHARP_WEB_REPO="${SHARP_WEB_REPO:-$HOME/Documents/ml-sharp-web}"
VENV="${SHARP_VENV:-$HOME/.venvs/sharp}"
CHECKPOINT="$HOME/.cache/sharp/sharp_2572gikvuh.pt"
OUT_DIR="$(cd "$(dirname "$0")/.." && pwd)/public/models"
MODEL="$OUT_DIR/sharp_web_predictor.onnx"

if [[ -f "$MODEL" && -f "$MODEL.data" ]]; then
  echo "Model already in $OUT_DIR"
  exit 0
fi

if [[ ! -x "$VENV/bin/python" ]]; then
  echo "Creating Python env in $VENV"
  uv venv --python 3.12 "$VENV"
  (cd "$SHARP_REPO" && VIRTUAL_ENV="$VENV" uv pip install -r requirements.txt)
  VIRTUAL_ENV="$VENV" uv pip install onnx onnxscript
fi

if [[ ! -f "$CHECKPOINT" ]]; then
  echo "Downloading the SHARP checkpoint (~2.8 GB)"
  mkdir -p "$(dirname "$CHECKPOINT")"
  curl -fL -o "$CHECKPOINT" https://ml-site.cdn-apple.com/models/sharp/sharp_2572gikvuh.pt
fi

echo "Exporting to ONNX (a few minutes)"
TMP="$(mktemp -d)"
"$VENV/bin/python" "$SHARP_WEB_REPO/scripts/export_sharp_onnx.py" \
  --sharp-repo "$SHARP_REPO" --checkpoint "$CHECKPOINT" --output "$TMP/sharp_web_predictor.onnx"

# The exporter writes one file per weight; the browser loader wants one .onnx.data sidecar.
mkdir -p "$OUT_DIR"
"$VENV/bin/python" - "$TMP/sharp_web_predictor.onnx" "$MODEL" <<'EOF'
import sys, onnx
model = onnx.load(sys.argv[1], load_external_data=True)
onnx.save_model(model, sys.argv[2], save_as_external_data=True, all_tensors_to_one_file=True,
                location='sharp_web_predictor.onnx.data', size_threshold=1024)
EOF
rm -rf "$TMP"
echo "Done: $MODEL"
