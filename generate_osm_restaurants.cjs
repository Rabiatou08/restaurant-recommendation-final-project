const fs = require('fs');

async function fetchOsmRestaurants() {
    console.log("Recherche de vrais restaurants sur OpenStreetMap (Abidjan)...");
    const url = 'https://overpass-api.de/api/interpreter';
    const query = `
    [out:json];
    area["name"="Abidjan"]->.searchArea;
    node["amenity"="restaurant"](area.searchArea);
    out 300;
    `;
    
    try {
        const response = await fetch(url, {
            method: 'POST',
            body: 'data=' + encodeURIComponent(query),
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' }
        });
        const data = await response.json();
        
        const restaurants = [];
        for (const node of data.elements) {
            if (!node.tags || !node.tags.name) continue;
            
            const r = {
                id: `osm_${node.id}`,
                name: node.tags.name,
                latitude: node.lat,
                longitude: node.lon,
                city: "Abidjan",
                commune: node.tags['addr:city'] || "Abidjan",
                address: node.tags['addr:street'] || "Abidjan",
                categories: [node.tags.cuisine ? node.tags.cuisine.charAt(0).toUpperCase() + node.tags.cuisine.slice(1) : "Local"],
                telephone: node.tags.phone || node.tags['contact:phone'] || null,
                site_web: node.tags.website || node.tags['contact:website'] || null,
                horaires: node.tags.opening_hours || null,
                
                // Nouveaux champs demandés
                image_principale: null,
                galerie_images: [],
                logo: null,
                menu_url: null,
                menu_pdf: null,
                menu_images: [],
                plats_populaires: [],
                prix_des_plats: [],
                ambiance: null,
                terrasse: node.tags.outdoor_seating === "yes" ? true : (node.tags.outdoor_seating === "no" ? false : null),
                climatisation: node.tags.air_conditioning === "yes" ? true : null,
                parking: "parking" in node.tags ? true : null,
                wifi: ["wlan", "yes"].includes(node.tags.internet_access) ? true : null,
                livraison: node.tags.delivery === "yes" ? true : null,
                reservation: null,
                whatsapp: node.tags['contact:whatsapp'] || null,
                facebook: node.tags['contact:facebook'] || null,
                instagram: node.tags['contact:instagram'] || null,
                tiktok: null,
                
                // Champs O'gust
                stars: 4.0,
                review_count: 0,
                price_level: (node.tags.cuisine || "").includes("fine_dining") ? "$$$" : "$$",
                avg_price: 10000,
                source: "osm_reel"
            };
            restaurants.push(r);
            if (restaurants.length >= 250) break;
        }
        
        console.log(`${restaurants.length} restaurants réels trouvés et traités.`);
        fs.writeFileSync('restaurants_ci_reels.json', JSON.stringify(restaurants, null, 2), 'utf-8');
        console.log("Sauvegarde réussie dans restaurants_ci_reels.json");
    } catch (e) {
        console.error("Erreur:", e);
    }
}

fetchOsmRestaurants();
