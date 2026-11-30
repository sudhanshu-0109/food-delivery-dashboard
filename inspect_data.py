import pandas as pd
import numpy as np

df = pd.read_excel('food_delivery_dataset.xlsx')

# 1. Delivery time
df['Delivery_Time_Num'] = df['Delivery_Time'].astype(str).str.replace('minutes', '', case=False).str.strip()
df['Delivery_Time_Num'] = pd.to_numeric(df['Delivery_Time_Num'], errors='coerce')

# 2. Average cost & Minimum order
def clean_currency(val):
    if pd.isna(val):
        return np.nan
    s = str(val).replace('₹', '').replace(',', '').strip()
    try:
        return float(s)
    except:
        return np.nan

df['Average_Cost_Num'] = df['Average_Cost'].apply(clean_currency)
df['Minimum_Order_Num'] = df['Minimum_Order'].apply(clean_currency)

# 3. Rating
df['Rating_Cat'] = df['Rating'].astype(str).str.strip()
df['Rating_Num'] = pd.to_numeric(df['Rating_Cat'], errors='coerce')

# 4. Votes & Reviews
df['Votes_Num'] = df['Votes'].replace('-', np.nan).fillna(0)
df['Votes_Num'] = pd.to_numeric(df['Votes_Num'], errors='coerce').fillna(0).astype(int)

df['Reviews_Num'] = df['Reviews'].replace('-', np.nan).fillna(0)
df['Reviews_Num'] = pd.to_numeric(df['Reviews_Num'], errors='coerce').fillna(0).astype(int)

# 5. Location
df['Location_Clean'] = df['Location'].astype(str).str.strip()

# 6. Cost Difference
df['Cost_Difference'] = df['Average_Cost_Num'] - df['Minimum_Order_Num']

print('--- Overall Metrics ---')
print('Total Restaurants:', len(df))
print('Overall Avg Delivery Time (mins):', round(df['Delivery_Time_Num'].mean(), 2))
print('Overall Avg Cost Difference: ₹', round(df['Cost_Difference'].mean(), 2))
print('Average Cost mean: ₹', round(df['Average_Cost_Num'].mean(), 2))
print('Minimum Order mean: ₹', round(df['Minimum_Order_Num'].mean(), 2))

loc_stats = df.groupby('Location_Clean').agg(
    avg_delivery_time=('Delivery_Time_Num', 'mean'),
    restaurant_count=('Delivery_Time_Num', 'count'),
    avg_cost_diff=('Cost_Difference', 'mean')
).sort_values(by='avg_delivery_time', ascending=False)

print('\nTop 10 Slowest Locations:')
for loc, row in loc_stats.head(10).iterrows():
    print(f"  {loc}: avg_time={row['avg_delivery_time']:.2f} mins, count={int(row['restaurant_count'])}")

slowest_loc = loc_stats.index[0]
print(f"\n#1 Slowest Location: {slowest_loc}")
print(f"Avg Delivery Time: {loc_stats.loc[slowest_loc, 'avg_delivery_time']:.2f} mins")
print(f"Restaurant Count: {int(loc_stats.loc[slowest_loc, 'restaurant_count'])}")

print('\nAll 35 Locations sorted descending:')
for rank, (loc, row) in enumerate(loc_stats.iterrows(), 1):
    print(f"  {rank}. {loc}: {row['avg_delivery_time']:.2f} mins ({int(row['restaurant_count'])} restaurants)")

print('\nRating counts:')
print(df['Rating_Cat'].value_counts())
