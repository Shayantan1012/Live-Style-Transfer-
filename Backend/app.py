import os
import uuid
import base64
from flask import Flask, request, jsonify
from werkzeug.utils import secure_filename
from style_transfer_full import run_style_transfer
from flask_cors import CORS

# -----------------------------
# Configuration
# -----------------------------
UPLOAD_DIR = "uploads"
OUTPUT_DIR = "outputs"
os.makedirs(UPLOAD_DIR, exist_ok=True)
os.makedirs(OUTPUT_DIR, exist_ok=True)

ALLOWED_EXT = {"png", "jpg", "jpeg"}

app = Flask(__name__)

# Allow only frontend origins & credentials
CORS(app,
     resources={r"/api/*": {"origins": ["http://localhost:5173", "http://localhost:3000"]}},
     supports_credentials=True)


def allowed_file(filename):
    return "." in filename and filename.rsplit(".", 1)[1].lower() in ALLOWED_EXT


@app.route("/api/style-transfer", methods=["POST"])
def style_transfer():
    """Takes two images from React (content + style), returns styled image"""
    if "content" not in request.files or "style" not in request.files:
        return jsonify({"error": "Both content and style images are required"}), 400

    content_file = request.files["content"]
    style_file = request.files["style"]

    if not allowed_file(content_file.filename) or not allowed_file(style_file.filename):
        return jsonify({"error": "Invalid image format"}), 400

    # Save input images temporarily
    content_filename = f"{uuid.uuid4().hex}_{secure_filename(content_file.filename)}"
    style_filename = f"{uuid.uuid4().hex}_{secure_filename(style_file.filename)}"
    content_path = os.path.join(UPLOAD_DIR, content_filename)
    style_path = os.path.join(UPLOAD_DIR, style_filename)
    content_file.save(content_path)
    style_file.save(style_path)

    iterations = int(request.form.get("iterations", 200))  # default 200

    # Output file
    output_filename = f"{uuid.uuid4().hex}_output.png"
    output_path = os.path.join(OUTPUT_DIR, output_filename)

    try:
        # Run Neural Style Transfer
        run_style_transfer(content_path, style_path, output_path, iterations=iterations)

        # Read result as base64
        with open(output_path, "rb") as f:
            img_base64 = base64.b64encode(f.read()).decode("utf-8")

        response = jsonify({
            "success": True,
            "output_image": img_base64
        })
    except Exception as e:
        response = jsonify({"error": str(e)}), 500
    finally:
        # ✅ Clean up temp files after response preparation
        for path in [content_path, style_path, output_path]:
            try:
                if os.path.exists(path):
                    os.remove(path)
                    print(f"🧹 Deleted temporary file: {path}")
            except Exception as cleanup_err:
                print(f"⚠️ Could not delete {path}: {cleanup_err}")

    return response


@app.route("/api/status")
def status():
    import torch
    return jsonify({
        "status": "ok",
        "torch_device": "cuda" if torch.cuda.is_available() else "cpu"
    })


if __name__ == "__main__":
    app.run(host="0.0.0.0", port=5000, debug=True)
