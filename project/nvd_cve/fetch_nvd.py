import requests
import json

def fetch_and_preprocess():
    url = "https://services.nvd.nist.gov/rest/json/cves/2.0?resultsPerPage=50"

    response = requests.get(url)
    raw_data = response.json()

    with open("nvd_raw.json", "w") as f:
        json.dump(raw_data, f, indent=2)

    print("Raw NVD data saved as nvd_raw.json")

if __name__ == "__main__":
    fetch_and_preprocess()
