from flask import Flask, request, jsonify, send_file
from generate_reviews import fetch_reviews_for_apps
from flask_cors import CORS
import uuid
import os

app = Flask(__name__)
CORS(app)

# In-memory store: download_key -> BytesIO buffer
_excel_store = {}


@app.route("/fetch-reviews", methods=["POST"])
def fetch_reviews():
    data = request.get_json()
    apps = data.get("apps", [])

    if not apps:
        return jsonify({"error": "No apps provided"}), 400

    try:
        buffer, summaries = fetch_reviews_for_apps(apps)

        download_key = str(uuid.uuid4())
        _excel_store[download_key] = buffer

        return jsonify({"results": summaries, "downloadKey": download_key})
    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": "Failed to fetch reviews"}), 500


@app.route("/download/<key>", methods=["GET"])
def download_file(key):
    buffer = _excel_store.pop(key, None)
    if buffer is None:
        return jsonify({"error": "File not found"}), 404

    return send_file(
        buffer,
        as_attachment=True,
        download_name="ios_reviews.xlsx",
        mimetype="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
    )


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port)
