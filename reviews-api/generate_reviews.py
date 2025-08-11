import requests
import pandas as pd
import pycountry
from dataclasses import dataclass
from concurrent.futures import ThreadPoolExecutor, as_completed
from typing import List, Dict
from io import BytesIO

import re


@dataclass
class Review:
    date: str
    country: str
    user_rating: int
    title: str
    body: str
    vote_sum: int
    vote_count: int
    app_version: str


def get_all_country_codes():
    return [country.alpha_2 for country in pycountry.countries]


def get_reviews(country_code, app_id):
    url = f"https://itunes.apple.com/{country_code}/rss/customerreviews/id={app_id}/sortBy=mostRecent/json"
    reviews = []
    try:
        r = requests.get(url, timeout=5)
        if r.status_code != 200:
            return "failed", []

        data = r.json()
        if "feed" in data and "entry" in data["feed"]:
            entry = data["feed"]["entry"]
            if isinstance(entry, dict):
                entry["country"] = country_code
                reviews.append(entry)
            elif isinstance(entry, list):
                entries_with_country = [
                    {**review, "country": country_code} for review in entry
                ]
                reviews.extend(entries_with_country)
            return "success", reviews
        else:
            return "no_reviews", []

    except requests.exceptions.RequestException:
        return "failed", []
    except Exception:
        return "failed", []


def parse_reviews(reviews_data):
    parsed_reviews = []
    for review_item in reviews_data:
        try:
            review = Review(
                date=review_item["updated"]["label"].split("T")[0],
                country=review_item["author"]["uri"]["label"].split("/")[3],
                app_version=review_item["im:version"]["label"],
                user_rating=int(review_item["im:rating"]["label"]),
                title=review_item["title"]["label"],
                body=review_item["content"]["label"],
                vote_sum=int(review_item["im:voteSum"]["label"]),
                vote_count=int(review_item["im:voteCount"]["label"]),
            )
            parsed_reviews.append(review.__dict__)
        except Exception as e:
            print(f"Error parsing review: {e}")
    return parsed_reviews


def fetch_reviews_threaded(app_id, country_codes, max_workers=15):
    def task(country_code):
        status, reviews = get_reviews(country_code, app_id)
        return country_code, status, reviews

    all_reviews = []
    successful, no_reviews, failed = [], [], []

    with ThreadPoolExecutor(max_workers=max_workers) as executor:
        futures = {executor.submit(task, code): code for code in country_codes}
        for future in as_completed(futures):
            country_code, status, reviews = future.result()
            if status == "success":
                all_reviews.extend(reviews)
                successful.append(country_code)
            elif status == "no_reviews":
                no_reviews.append(country_code)
            elif status == "failed":
                failed.append(country_code)

    return all_reviews, successful, no_reviews, failed


def create_pandas_dataframe(reviews_list):
    return pd.DataFrame(reviews_list)


def sanitize_filename(app_name):
    return re.sub(r"[^a-zA-Z0-9_]+", "_", app_name.lower())


def save_to_excel(df, app_name):
    output_path = f"ios_{sanitize_filename(app_name)}reviews.xlsx"

    df.to_excel(output_path, index=False)
    return output_path


def fetch_reviews_for_apps(apps: List[Dict]):
    country_codes = get_all_country_codes()
    summaries = []

    # Create a single Excel file with multiple sheets
    with pd.ExcelWriter(f"ios_multiple_apps_reviews.xlsx", engine="openpyxl") as writer:
        for app in apps:
            app_id = app["id"]
            app_name = app["name"]
            print(f"\n📱 Processing {app_name} ({app_id})")

            all_reviews, successful, no_reviews, failed = fetch_reviews_threaded(
                app_id, country_codes
            )
            parsed_reviews = parse_reviews(all_reviews)

            if parsed_reviews:
                # Create DataFrame and sort by date
                df = create_pandas_dataframe(parsed_reviews).sort_values(
                    by="date", ascending=False
                )

                # Add app name column to identify which app each review belongs to
                df["app_name"] = app_name

                # Write to Excel sheet (sanitize sheet name for Excel compatibility)
                sheet_name = sanitize_filename(app_name)[
                    :31
                ]  # Excel sheet names limited to 31 chars
                df.to_excel(writer, sheet_name=sheet_name, index=False)

                summaries.append(
                    {
                        "appName": app_name,
                        "status": "success",
                        "totalReviews": len(parsed_reviews),
                        "countryCount": len(successful),
                        "spreadsheet": "ios_multiple_apps_reviews.xlsx",  # All apps use same filename
                    }
                )
            else:
                summaries.append(
                    {
                        "appName": app_name,
                        "status": "failed",
                        "totalReviews": 0,
                        "countryCount": 0,
                        "spreadsheet": "ios_multiple_apps_reviews.xlsx",  # Still reference the same file
                    }
                )

    return summaries
