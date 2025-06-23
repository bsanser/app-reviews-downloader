from flask import Flask, request, jsonify, send_from_directory
from generate_reviews import fetch_reviews_for_apps
import os
from flask_cors import CORS

app = Flask(__name__)
CORS(app)


@app.route("/fetch-reviews", methods=["POST"])
def fetch_reviews():
    print("hello")
    data = request.get_json()
    apps = data.get("apps", [])

    if not apps:
        return jsonify({"error": "No apps provided"}), 400

    try:
        summaries = fetch_reviews_for_apps(apps)
        return jsonify({"results": summaries})
    except Exception as e:
        print("Error:", str(e))
        return jsonify({"error": "Failed to fetch reviews"}), 500


@app.route("/download/<filename>", methods=["GET"])
def download_file(filename):
    folder = os.getcwd()
    try:
        return send_from_directory(folder, filename, as_attachment=True)
    except Exception as e:
        print(f"❌ Error sending file: {e}")
        return jsonify({"error": "File not found"}), 404


if __name__ == "__main__":
    app.run(port=5001)
