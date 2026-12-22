import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse

# ----------------------------
# HTML Feature Extraction Part 1
# ----------------------------

def extract_html_features_part1(url):

    feature = {}

    # Default values
    feature["LineOfCode"] = 0
    feature["LargestLineLength"] = 0
    feature["HasTitle"] = 0
    feature["Title"] = ""
    feature["DomainTitleMatchScore"] = 0.0
    feature["URLTitleMatchScore"] = 0.0
    feature["HasFavicon"] = 0
    feature["Robots"] = 0
    feature["IsResponsive"] = 0
    feature["NoOfURLRedirect"] = 0
    feature["NoOfSelfRedirect"] = 0
    feature["HasDescription"] = 0
    feature["NoOfPopup"] = 0
    feature["NoOfiFrame"] = 0

    try:

        response = requests.get(
            url,
            timeout=10,
            allow_redirects=True,
            headers={"User-Agent":"Mozilla/5.0"}
        )

        html = response.text

        soup = BeautifulSoup(html, "html.parser")

        parsed = urlparse(url)

        domain = parsed.netloc.lower()

        # ------------------------
        # Redirects
        # ------------------------

        feature["NoOfURLRedirect"] = len(response.history)

        self_redirect = 0

        for r in response.history:

            if urlparse(r.url).netloc.lower() == domain:
                self_redirect += 1

        feature["NoOfSelfRedirect"] = self_redirect

        # ------------------------
        # HTML Statistics
        # ------------------------

        lines = html.splitlines()

        feature["LineOfCode"] = len(lines)

        if len(lines) > 0:
            feature["LargestLineLength"] = max(len(i) for i in lines)

        # ------------------------
        # Title
        # ------------------------

        if soup.title and soup.title.string:

            title = soup.title.string.strip()

            feature["HasTitle"] = 1

            feature["Title"] = title

            title_words = set(title.lower().split())

            domain_words = set(domain.replace(".", " ").split())

            url_words = set(url.lower().replace("/", " ").split())

            if len(title_words) > 0:

                feature["DomainTitleMatchScore"] = round(
                    len(title_words & domain_words) /
                    len(title_words),4
                )

                feature["URLTitleMatchScore"] = round(
                    len(title_words & url_words) /
                    len(title_words),4
                )

        # ------------------------
        # Favicon
        # ------------------------

        if soup.find("link", rel=lambda x: x and "icon" in x.lower()):
            feature["HasFavicon"] = 1

        # ------------------------
        # Meta Description
        # ------------------------

        if soup.find("meta", attrs={"name":"description"}):
            feature["HasDescription"] = 1

        # ------------------------
        # Responsive Website
        # ------------------------

        if soup.find("meta", attrs={"name":"viewport"}):
            feature["IsResponsive"] = 1

        # ------------------------
        # Robots
        # ------------------------

        robots_url = parsed.scheme + "://" + parsed.netloc + "/robots.txt"

        try:

            r = requests.get(robots_url, timeout=5)

            if r.status_code == 200:
                feature["Robots"] = 1

        except:
            pass

        # ------------------------
        # iFrames
        # ------------------------

        feature["NoOfiFrame"] = len(soup.find_all("iframe"))

        # ------------------------
        # Popup Approximation
        # ------------------------

        scripts = soup.find_all("script")

        popup = 0

        popup_keywords = [
            "window.open",
            "alert(",
            "confirm(",
            "prompt("
        ]

        for s in scripts:

            txt = s.get_text()

            for word in popup_keywords:

                if word in txt:
                    popup += 1

        feature["NoOfPopup"] = popup

    except Exception:

        pass

    return feature


# ----------------------------
# Example
# ----------------------------

if __name__ == "__main__":

    url = "https://www.nerdscandy.com"

    f = extract_html_features_part1(url)

    for k,v in f.items():
        print(f"{k:30} : {v}")