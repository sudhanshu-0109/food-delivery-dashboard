import urllib.request

try:
    with urllib.request.urlopen('http://localhost:3000/') as response:
        status = response.status
        html = response.read().decode('utf-8')
        print(f"Status: {status}")
        print(f"HTML Length: {len(html)}")
        print("Root div present:", '<div id="root"></div>' in html)
        print("JS Bundle present:", 'src="/assets/index-' in html)
        print("CSS Bundle present:", 'href="/assets/index-' in html)
        
    with urllib.request.urlopen('http://localhost:3000/food_delivery_dataset.xlsx') as response:
        data = response.read()
        print(f"Excel file HTTP Status: {response.status}, Size: {len(data)} bytes")
except Exception as e:
    print("Error:", e)
