import plotly.express as px

# נתונים לדוגמה לסימון מדינות על הגלובוס
data = {
    'Country': ['Israel', 'United States', 'France', 'Japan', 'Brazil'],
    'Value': [10, 50, 30, 40, 20]
}

fig = px.choropleth(
    data,
    locations='Country',
    locationmode='country names',
    color='Value',
    hover_name='Country',
    color_continuous_scale='Viridis'
)

# הגדרת ההקרנה לגלובוס תלת-ממדי (Orthographic)
fig.update_geos(
    projection_type="orthographic",
    showland=True,
    landcolor="rgb(243, 243, 243)",
    showocean=True,
    oceancolor="rgb(204, 229, 255)",
    showcountries=True,
    countrycolor="rgb(204, 204, 204)"
)

fig.update_layout(
    title_text='Interactive 3D Globe',
    title_x=0.5
)

fig.show()