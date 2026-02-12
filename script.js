const map = new maplibregl.Map({
    container: 'map',
    style: 'https://basemaps.cartocdn.com/gl/positron-nolabels-gl-style/style.json',
    center: [-1.698787, 48.152842],
    zoom: 17.8, pitch: 60, bearing: -10, antialias: true
});

map.on('load', () => {
    const urlBase = 'https://raw.githubusercontent.com/lukecrvgenty/workshopdata/refs/heads/main/';

    map.addSource('src-arbres', { type: 'geojson', data: urlBase + 'arbresprojet.geojson' });
    map.addSource('src-future-vege', { type: 'geojson', data: urlBase + 'futurevege.geojson' });
    map.addSource('src-batis-1', { type: 'geojson', data: urlBase + 'batiscestbon.geojson' });
    map.addSource('src-batis-2', { type: 'geojson', data: urlBase + 'batisokkk.geojson' });

    // 1. MASSIFS
    map.addLayer({
        'id': 'future-vege-layer', 'type': 'fill-extrusion', 'source': 'src-future-vege',
        'paint': {
            'fill-extrusion-color': ['match', ['get', 'Type'], 'Arbustif', '#1e8449', 'Herbacé', '#52be80', 'Haie', '#145a32', '#2ecc71'],
            'fill-extrusion-height': ['coalesce', ['*', ['get', 'taille'], 1.2], 1.5],
            'fill-extrusion-opacity': 0.8
        }
    });

    // 2. BÂTIMENTS
    const paintArchi = {
        'fill-extrusion-color': ['match', ['get', 'ID'], 'projet', '#c5a059', 'Projet', '#c5a059', '#ffffff'],
        'fill-extrusion-height': ['coalesce', ['get', 'HAUTEUR'], 10],
        'fill-extrusion-opacity': 0.95, 'fill-extrusion-vertical-gradient': true
    };
    map.addLayer({ 'id': 'batis-1', 'type': 'fill-extrusion', 'source': 'src-batis-1', 'paint': paintArchi });
    map.addLayer({ 'id': 'batis-2', 'type': 'fill-extrusion', 'source': 'src-batis-2', 'paint': paintArchi });

    // 3. ARBRES CURE-DENTS
    map.addLayer({
        'id': 'arbres-troncs', 'type': 'fill-extrusion', 'source': 'src-arbres',
        'paint': {
            'fill-extrusion-color': '#795548',
            'fill-extrusion-height': ['*', ['coalesce', ['get', 'taille'], 6], 0.7],
            'fill-extrusion-base': 0, 'fill-extrusion-opacity': 1
        }
    });
    map.addLayer({
        'id': 'arbres-canopee', 'type': 'fill-extrusion', 'source': 'src-arbres',
        'paint': {
            'fill-extrusion-color': '#2ecc71',
            'fill-extrusion-base': ['*', ['coalesce', ['get', 'taille'], 6], 0.7],
            'fill-extrusion-height': ['*', ['coalesce', ['get', 'taille'], 6], 1.2],
            'fill-extrusion-opacity': 0.9, 'fill-extrusion-vertical-gradient': true
        }
    });
});

// Fonctions
function switchlayer(id) {
    const layers = { 
        'batiments-3d': ['batis-1', 'batis-2'], 
        'arbres': ['arbres-troncs', 'arbres-canopee', 'future-vege-layer'] 
    };
    const checkId = id === 'batiments-3d' ? 'BatisCB' : 'VegeCB';
    const isChecked = document.getElementById(checkId).checked;
    layers[id].forEach(l => {
        if (map.getLayer(l)) map.setLayoutProperty(l, 'visibility', isChecked ? 'visible' : 'none');
    });
}

document.getElementById('VueProjet').onclick = () => {
    map.flyTo({ center: [-1.698787, 48.152842], zoom: 18.5, pitch: 60 });
    updateBtn('VueProjet');
};
document.getElementById('VueRennes').onclick = () => {
    map.flyTo({ center: [-1.698787, 48.152842], zoom: 16, pitch: 0 });
    updateBtn('VueRennes');
};

function updateBtn(id) {
    document.querySelectorAll('.btn-ui').forEach(b => b.classList.remove('active'));
    document.getElementById(id).classList.add('active');
}

document.getElementById('export-img').onclick = () => {
    map.once('idle', () => {
        const link = document.createElement('a');
        link.download = 'Alphasis.png';
        link.href = map.getCanvas().toDataURL();
        link.click();
    });
};