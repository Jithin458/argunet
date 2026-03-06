import requests

res = requests.get("http://localhost:8000/analytics/user/1/argument-votes")
print("Argument Votes:")
print(res.status_code)
print(res.json())

res2 = requests.get("http://localhost:8000/analytics/user/1/voter-regions")
print("\nVoter Regions:")
print(res2.status_code)
print(res2.json())
