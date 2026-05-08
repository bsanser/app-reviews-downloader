from flask import Flask, request, jsonify, make_response
from generate_reviews import fetch_reviews_for_apps
from flask_cors import CORS
import os
import json

app = Flask(__name__)
CORS(app, expose_headers=["X-Review-Summaries"])


@app.route("/health", methods=["GET"])
def health():
    return jsonify({"status": "ok"}), 200


@app.route("/fetch-reviews", methods=["POST"])
def fetch_reviews():
    data = request.get_json()
    apps = data.get("apps", [])

    if not apps:
        return jsonify({"error": "No apps provided"}), 400

    try:
        buffer, summaries = fetch_reviews_for_apps(apps)

        response = make_response(buffer.getvalue())
        response.headers["Content-Type"] = "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"
        response.headers["X-Review-Summaries"] = json.dumps(summaries)
        return response
    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": "Failed to fetch reviews"}), 500


if __name__ == "__main__":
    port = int(os.environ.get("PORT", 5001))
    app.run(host="0.0.0.0", port=port)
