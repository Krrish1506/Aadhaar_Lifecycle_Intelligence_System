# 🗺️ Geographic Visualization - India Cluster Map

**Purpose:** Visualize state clusters on India map for policy-friendly presentation

This notebook creates an interactive India map showing:
- High Growth states (Green)
- Stable states (Blue)  
- Maintenance Heavy states (Red)

## Installation

```bash
pip install plotly geopandas
```

## Code

```python
import pandas as pd
import plotly.express as px
import plotly.graph_objects as go

# Load cluster results (from cluster_analysis service)
# For demo, we'll create sample data
cluster_data = {
    'state': ['Maharashtra', 'Karnataka', 'Tamil Nadu', 'Gujarat', 'Rajasthan', 
              'Madhya Pradesh', 'Delhi', 'Punjab', 'Haryana'],
    'cluster': ['High Growth', 'High Growth', 'High Growth', 'High Growth',
                'Stable', 'Stable', 'Maintenance Heavy', 'Maintenance Heavy', 'Maintenance Heavy'],
    'lsi': [0.9, 0.95, 0.88, 0.92, 1.2, 1.15, 2.1, 2.3, 2.0],
    'total_activity': [5000000, 4500000, 4200000, 3800000, 3000000, 2800000, 2500000, 2200000, 2000000]
}

df = pd.DataFrame(cluster_data)

# Color mapping
color_map = {
    'High Growth': '#10b981',  # Green
    'Stable': '#3b82f6',       # Blue
    'Maintenance Heavy': '#ef4444'  # Red
}

df['color'] = df['cluster'].map(color_map)

# Create India map using Plotly
fig = px.scatter_geo(
    df,
    locations='state',
    locationmode='country names',
    color='cluster',
    hover_name='state',
    hover_data={'lsi': ':.2f', 'total_activity': ':,'},
    size='total_activity',
    color_discrete_map=color_map,
    title='India - Aadhaar Lifecycle Clusters',
    projection='natural earth'
)

fig.update_geos(
    visible=True,
    resolution=50,
    showcountries=True,
    countrycolor="lightgray",
    fitbounds="locations"
)

fig.update_layout(
    title_font_size=20,
    geo=dict(
        showframe=False,
        showcoastlines=True,
        projection_type='mercator'
    ),
    height=600
)

fig.write_html('../india_cluster_map.html')
fig.show()

print("✅ India cluster map saved: india_cluster_map.html")
```

## Alternative: Simple Visualization

If geopandas is not available, use this simpler approach:

```python
import matplotlib.pyplot as plt
import seaborn as sns

# Cluster distribution
cluster_counts = df['cluster'].value_counts()

fig, (ax1, ax2) = plt.subplots(1, 2, figsize=(14, 6))

# Bar chart
colors = [color_map[c] for c in cluster_counts.index]
ax1.bar(cluster_counts.index, cluster_counts.values, color=colors, alpha=0.7, edgecolor='black')
ax1.set_xlabel('Cluster', fontsize=12)
ax1.set_ylabel('Number of States', fontsize=12)
ax1.set_title('State Distribution by Cluster', fontsize=14, fontweight='bold')
ax1.grid(axis='y', alpha=0.3)

# Pie chart
ax2.pie(cluster_counts.values, labels=cluster_counts.index, colors=colors,
        autopct='%1.1f%%', startangle=90, textprops={'fontsize': 12})
ax2.set_title('Cluster Proportions', fontsize=14, fontweight='bold')

plt.tight_layout()
plt.savefig('../cluster_distribution.png', dpi=300, bbox_inches='tight')
plt.show()

print("✅ Cluster distribution saved: cluster_distribution.png")
```

## Output

This creates:
1. `india_cluster_map.html` - Interactive map
2. `cluster_distribution.png` - Static charts

Use these in:
- Insights report
- Admin dashboard
- Presentation slides
