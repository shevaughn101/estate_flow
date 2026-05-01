import requests
from bs4 import BeautifulSoup
import time

# The URL of your Node.js API
API_URL = "http://localhost:3000/api/lands"

def send_to_backend(property_data):
    try:
        response = requests.post(API_URL, json=property_data)
        if response.status_code == 201:
            print(f"✅ Successfully added: {property_data['title']}")
            print(f"🤖 AI Response: {response.json().get('ai_recommendation')}")
        else:
            print(f"❌ Failed to add {property_data['title']}: {response.text}")
    except Exception as e:
        print(f"⚠️ Connection Error: {e}")

def scrape_properties(url):
    print(f"Searching for listings at: {url}...")
    # Add headers to look like a real browser
    headers = {'User-Agent': 'Mozilla/5.0'}
    
    try:
        response = requests.get(url, headers=headers)
        soup = BeautifulSoup(response.text, 'html.parser')

        # NOTE: You will need to inspect the specific website 
        # to find the correct CSS classes (e.g., 'listing-card')
        listings = soup.find_all('div', class_='listing-item') 

        for item in listings:
            # Example logic to extract data
            data = {
                "title": item.find('h2').text.strip(),
                "location": "Manchester", # Default for testing
                "parish": "Manchester",
                "size": 1.5,               # Simulated size in acres
                "price": 18000000,         # Simulated price in JMD
                "agent_id": 0              # Using the agent you created earlier
            }
            
            send_to_backend(data)
            time.sleep(1) # Be nice to the website's server!

    except Exception as e:
        print(f"Error during scraping: {e}")

# Example usage (Replace with a real Jamaican real estate URL)
# scrape_properties("https://example-jamaica-real-estate.com/listings")

# For testing right now, let's just send one fake listing:
test_data = {
    "title": "New Mandeville Heights Lot",
    "location": "Kendal Road",
    "parish": "Manchester",
    "size": 0.75,
    "price": 9500000,
    "agent_id": 0
}
send_to_backend(test_data)