import requests
from bs4 import BeautifulSoup
from urllib.parse import urlparse

# ----------------------------------
# HTML Feature Extraction Part 2
# ----------------------------------

def extract_html_features_part2(url):

    feature = {}

    # Default Values
    feature["HasExternalFormSubmit"] = 0
    feature["HasSocialNet"] = 0
    feature["HasSubmitButton"] = 0
    feature["HasHiddenFields"] = 0
    feature["HasPasswordField"] = 0

    feature["Bank"] = 0
    feature["Pay"] = 0
    feature["Crypto"] = 0

    feature["HasCopyrightInfo"] = 0

    feature["NoOfImage"] = 0
    feature["NoOfCSS"] = 0
    feature["NoOfJS"] = 0

    feature["NoOfSelfRef"] = 0
    feature["NoOfEmptyRef"] = 0
    feature["NoOfExternalRef"] = 0

    try:

        response = requests.get(
            url,
            timeout=10,
            headers={"User-Agent":"Mozilla/5.0"}
        )

        soup = BeautifulSoup(response.text,"html.parser")

        parsed = urlparse(url)

        domain = parsed.netloc.lower()

        # ---------------------------------
        # Images
        # ---------------------------------

        feature["NoOfImage"] = len(soup.find_all("img"))

        # ---------------------------------
        # CSS
        # ---------------------------------

        feature["NoOfCSS"] = len(
            soup.find_all("link", rel=lambda x:x and "stylesheet" in x.lower())
        )

        # ---------------------------------
        # JavaScript
        # ---------------------------------

        feature["NoOfJS"] = len(soup.find_all("script"))

        # ---------------------------------
        # Forms
        # ---------------------------------

        forms = soup.find_all("form")

        for form in forms:

            action = form.get("action","")

            if action.startswith("http"):

                if domain not in action.lower():

                    feature["HasExternalFormSubmit"] = 1

        # ---------------------------------
        # Submit Button
        # ---------------------------------

        if soup.find("input",{"type":"submit"}):

            feature["HasSubmitButton"] = 1

        if soup.find("button",{"type":"submit"}):

            feature["HasSubmitButton"] = 1

        # ---------------------------------
        # Hidden Fields
        # ---------------------------------

        feature["HasHiddenFields"] = len(
            soup.find_all("input",{"type":"hidden"})
        )

        # ---------------------------------
        # Password Field
        # ---------------------------------

        if soup.find("input",{"type":"password"}):

            feature["HasPasswordField"] = 1

        # ---------------------------------
        # Social Network
        # ---------------------------------

        social = [
            "facebook",
            "twitter",
            "instagram",
            "linkedin",
            "youtube",
            "telegram",
            "whatsapp"
        ]

        html = response.text.lower()

        if any(site in html for site in social):

            feature["HasSocialNet"] = 1

        # ---------------------------------
        # Bank / Pay / Crypto
        # ---------------------------------

        bank_words = [
            "bank",
            "banking",
            "credit",
            "debit",
            "account",
            "loan"
        ]

        pay_words =[
    # Payment and checkout
    "payment", "payments", "pay now", "checkout", "check out",
    "make payment", "make a payment", "payment gateway",
    "payment method", "complete payment", "secure payment",
    "pay online", "payment processing", "payment page",

    # Billing and invoices
    "billing", "bill payment", "invoice", "invoices",
    "amount due", "outstanding balance", "due amount",
    "pay bill", "billing address", "payment due",
    "subscription payment", "recurring payment",

    # Cards and banking
    "credit card", "debit card", "card number",
    "cardholder", "expiry date", "expiration date",
    "cvv", "cvc", "card verification", "net banking",
    "bank transfer", "payment details", "payment information",

    # Transactions and orders
    "transaction", "transaction id", "order total",
    "purchase", "place order", "confirm order",
    "payment confirmation", "payment successful",
    "payment failed", "refund", "receipt", "order summary",

    # Verification and account updates
    "verify payment", "confirm billing", "payment verification",
    "billing verification", "update payment method",
    "payment declined", "reactivate subscription"
]

 
        
        crypto_words = [
    # Coins and tokens
    "bitcoin", "ethereum", "litecoin", "ripple", "xrp",
    "solana", "cardano", "dogecoin", "tether", "usdt",
    "usdc", "bnb", "tron", "polkadot", "avalanche",
    "shiba inu", "monero", "chainlink", "polygon",

    # Wallets and keys
    "crypto wallet", "bitcoin wallet", "ethereum wallet",
    "wallet address", "private key", "public key",
    "seed phrase", "recovery phrase", "secret phrase",
    "wallet recovery", "connect wallet", "wallet connection",
    "metamask", "trust wallet", "ledger wallet",
    "trezor", "web3 wallet",

    # Exchanges and trading
    "crypto exchange", "cryptocurrency exchange",
    "crypto trading", "spot trading", "margin trading",
    "futures trading", "trading pair", "buy bitcoin",
    "sell bitcoin", "buy crypto", "sell crypto",
    "crypto market", "trading volume", "coinbase",
    "binance", "kraken", "bybit", "okx", "kucoin",

    # Blockchain
    "blockchain", "distributed ledger", "smart contract",
    "transaction hash", "crypto transfer", "gas fee",
    "gas price", "mining pool", "crypto mining",
    "hash rate", "proof of stake", "proof of work",
    "decentralized finance", "defi", "web3",
    "token swap", "cross-chain bridge",

    # Payments and activities
    "crypto payment", "pay with bitcoin", "deposit crypto",
    "withdraw crypto", "crypto deposit", "crypto withdrawal",
    "send bitcoin", "receive bitcoin", "stablecoin",
    "token sale", "initial coin offering", "staking rewards",
    "liquidity pool", "yield farming", "airdrop claim",

    # Potentially suspicious phrases
    "claim crypto reward", "free bitcoin",
    "double your bitcoin", "wallet verification",
    "verify wallet", "wallet suspended", "recover crypto",
    "unlock wallet", "crypto giveaway", "validate wallet",
    "claim airdrop", "wallet synchronization", "asset recovery"
]


        if any(word in html for word in bank_words):

            feature["Bank"] = 1

        if any(word in html for word in pay_words):

            feature["Pay"] = 1

        if any(word in html for word in crypto_words):

            feature["Crypto"] = 1

        # ---------------------------------
        # Copyright
        # ---------------------------------

        if "copyright" in html or "©" in html:

            feature["HasCopyrightInfo"] = 1

        # ---------------------------------
        # References
        # ---------------------------------

        links = soup.find_all("a",href=True)

        for link in links:

            href = link["href"].strip()

            if href == "" or href == "#":

                feature["NoOfEmptyRef"] += 1

            elif href.startswith("/"):

                feature["NoOfSelfRef"] += 1

            elif domain in href.lower():

                feature["NoOfSelfRef"] += 1

            elif href.startswith("http"):

                feature["NoOfExternalRef"] += 1

    except Exception:

        pass

    return feature


# -----------------------------
# Example
# -----------------------------

if __name__ == "__main__":

    url = "https://www.google.com"

    features = extract_html_features_part2(url)

    for k,v in features.items():

        print(f"{k:30} : {v}")