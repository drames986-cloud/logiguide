const chatWindow = document.getElementById('chatWindow');
const chatInput = document.getElementById('chatInput');
const chatSend = document.getElementById('chatSend');
const aplForm = document.getElementById('aplForm');
const aplResult = document.getElementById('aplResult');

const responses = [
  {
    keywords: ['demande', 'logement', 'social'],
    answer: 'Pour faire une demande HLM, réunissez vos documents, remplissez le dossier de demande et contactez votre mairie ou bailleur social.'
  },
  {
    keywords: ['apl', 'aide', 'logement'],
    answer: 'L\'APL dépend du loyer, des ressources et de la composition du foyer. Faites une simulation et contactez la CAF pour une estimation précise.'
  },
  {
    keywords: ['documents', 'dossier', 'pièces'],
    answer: 'Les pièces courantes sont pièce d\'identité, avis d\'imposition, justificatif de revenus, quittance de loyer et justificatif de domicile.'
  },
  {
    keywords: ['association', 'aide', 'accompagnement'],
    answer: 'Vous pouvez contacter l\'ADIL, Habitat et Humanisme ou le Secours Catholique pour un accompagnement dans votre démarche logement.'
  },
  {
    keywords: ['plafond', 'ressources'],
    answer: 'Les plafonds HLM varient selon la zone géographique et la composition du foyer ; vérifiez les plafonds applicables à votre secteur.'
  }
];

function addMessage(text, type = 'bot') {
  const message = document.createElement('div');
  message.className = `message ${type}`;
  message.textContent = text;
  chatWindow.appendChild(message);
  chatWindow.scrollTop = chatWindow.scrollHeight;
}

function getResponse(question) {
  const normalized = question.toLowerCase();
  for (const item of responses) {
    if (item.keywords.some(keyword => normalized.includes(keyword))) {
      return item.answer;
    }
  }
  return 'Je suis désolé, je n\'ai pas l\'information exacte. Vous pouvez poser une autre question ou contacter un service d\'aide logement.';
}

chatSend.addEventListener('click', () => {
  const question = chatInput.value.trim();
  if (!question) return;
  addMessage(question, 'user');
  setTimeout(() => addMessage(getResponse(question), 'bot'), 300);
  chatInput.value = '';
  chatInput.focus();
});

chatInput.addEventListener('keydown', event => {
  if (event.key === 'Enter') {
    event.preventDefault();
    chatSend.click();
  }
});

const checklistItems = document.querySelectorAll('#checklist input[type="checkbox"]');
const checkSummary = document.getElementById('checkSummary');

function updateChecklist() {
  const total = checklistItems.length;
  const checked = Array.from(checklistItems).filter(item => item.checked).length;
  checkSummary.textContent = `${checked} sur ${total} documents cochés`;
}

checklistItems.forEach(item => item.addEventListener('change', updateChecklist));
updateChecklist();

const aplFields = [
  document.getElementById('loyer'),
  document.getElementById('charges'),
  document.getElementById('revenu'),
  document.getElementById('personnes'),
  document.getElementById('enfants'),
  document.getElementById('situation'),
  document.getElementById('zone')
];

function calculateAPL() {
  const loyer = Number(document.getElementById('loyer').value);
  const revenu = Number(document.getElementById('revenu').value);
  const charges = Number(document.getElementById('charges').value) || 0;
  const personnes = Number(document.getElementById('personnes').value);
  const enfants = Number(document.getElementById('enfants').value) || 0;
  const situation = document.getElementById('situation').value;
  const zone = document.getElementById('zone').value;

  if (!loyer || !revenu || !personnes || !zone || !situation) {
    aplResult.innerHTML = 'Entrez vos informations pour obtenir une estimation.';
    return;
  }

  const plafonds = {
    '1': { 1: 519, 2: 575, 3: 643, 4: 713, 5: 783, 6: 860 },
    '2': { 1: 456, 2: 505, 3: 560, 4: 620, 5: 675, 6: 735 },
    '3': { 1: 395, 2: 440, 3: 490, 4: 540, 5: 590, 6: 640 }
  };

  const composition = Math.min(personnes, 6);
  const plafondLoyer = plafonds[zone][composition] || plafonds[zone][6];
  const loyerPlafonne = Math.min(loyer + charges, plafondLoyer);

  const familleCoeffs = {
    celibataire: 1,
    couple: 0.95,
    famille: 0.88,
    monoparental: 0.92
  };

  const zoneCoeffs = { '1': 0.72, '2': 0.66, '3': 0.60 };
  const ressources = revenu;
  const participationBase = Math.max(0, ressources * 0.18 + personnes * 55 + enfants * 35);
  const participation = Math.min(participationBase * familleCoeffs[situation], loyerPlafonne * 0.85);
  const aplEstime = Math.max(0, Math.round((loyerPlafonne - participation) * zoneCoeffs[zone]));

  aplResult.innerHTML = `
    <p><strong>Plafond 2024 retenu :</strong> ${plafondLoyer} €</p>
    <p><strong>Loyer plafonné :</strong> ${loyerPlafonne.toFixed(0)} €</p>
    <p><strong>Participation estimée :</strong> ${participation.toFixed(0)} €</p>
    <p><strong>APL estimée :</strong> <span class="apl-highlight">${aplEstime} € / mois</span></p>
    <p class="small-note">Estimation indicative basée sur les barèmes APL 2024. La CAF peut ajuster le montant réel selon votre dossier.</p>
  `;
}

aplFields.forEach(field => field && field.addEventListener('input', calculateAPL));

aplForm.addEventListener('submit', event => {
  event.preventDefault();
  calculateAPL();
});

calculateAPL();

const organizations = [
  {
    name: 'Fondation Abbé Pierre',
    address: '84 rue de Longchamp, 75116 Paris',
    phone: '01 45 84 86 40',
    email: 'info@fondation-abbe-pierre.fr',
    website: 'www.fondation-abbe-pierre.fr',
    lat: 48.8653,
    lng: 2.2927
  },
  {
    name: 'Action Logement',
    address: '8 rue de Vouillé, 75015 Paris',
    phone: '01 40 58 50 00',
    email: 'contact@actionlogement.fr',
    website: 'www.actionlogement.fr',
    lat: 48.8395,
    lng: 2.2983
  },
  {
    name: 'SOLIHA (Solidarités Habitat)',
    address: '28 rue de Turenne, 75004 Paris',
    phone: '01 42 77 88 20',
    email: 'contact@soliha.fr',
    website: 'www.soliha.fr',
    lat: 48.8623,
    lng: 2.3700
  },
  {
    name: 'UNHAJ (Union Nationale des Habitats Jeunes)',
    address: '8 rue Chalgrin, 75016 Paris',
    phone: '01 53 70 38 38',
    email: 'contact@unhaj.org',
    website: 'www.unhaj.org',
    lat: 48.8676,
    lng: 2.2897
  },
  {
    name: 'Fondation de France',
    address: '40 avenue Hoche, 75008 Paris',
    phone: '01 44 21 31 00',
    email: 'contact@fdf.org',
    website: 'www.fondationdefrance.org',
    lat: 48.8791,
    lng: 2.3048
  },
  {
    name: 'Emmaüs France',
    address: '142 rue du Dessous des Berges, 75013 Paris',
    phone: '01 53 82 48 50',
    email: 'contact@emmaus-france.org',
    website: 'www.emmaus-france.org',
    lat: 48.8290,
    lng: 2.3755
  },
  {
    name: 'Secours Catholique',
    address: '66 avenue du Maine, 75014 Paris',
    phone: '01 45 49 52 50',
    email: 'siege@secours-catholique.org',
    website: 'www.secours-catholique.org',
    lat: 48.8313,
    lng: 2.3239
  },
  {
    name: 'Habitat et Humanisme',
    address: '27 rue Martel, 75010 Paris',
    phone: '01 56 02 68 68',
    email: 'contact@habitat-humanisme.org',
    website: 'www.habitat-humanisme.org',
    lat: 48.8723,
    lng: 2.3651
  },
  {
    name: 'France Terre d\'Asile',
    address: '126 boulevard de la Villette, 75010 Paris',
    phone: '01 53 19 84 84',
    email: 'contact@france-terre-asile.org',
    website: 'www.france-terre-asile.org',
    lat: 48.8750,
    lng: 2.3820
  },
  {
    name: 'ALPIL (Association de Lutte Pour l\'Insertion et le Logement)',
    address: '57 rue Sala, 69002 Lyon',
    phone: '04 78 29 36 33',
    email: 'contact@alpil.org',
    website: 'www.alpil.org',
    lat: 45.7640,
    lng: 4.8357
  },
  {
    name: 'FAPIL (Fédération des ADIL)',
    address: '2 rue Saint-Martin, 75004 Paris',
    phone: '01 42 71 08 50',
    email: 'contact@fapil.fr',
    website: 'www.fapil.fr',
    lat: 48.8612,
    lng: 2.3504
  },
  {
    name: 'AIVS (Aide Information Vie Sociale)',
    address: '4 avenue du Professeur Lemierre, 75020 Paris',
    phone: '01 43 64 18 18',
    email: 'contact@aivs.org',
    website: 'www.aivs.org',
    lat: 48.8550,
    lng: 2.4080
  }
];

let map = null;
let markers = [];

function initMap() {
  if (map) return;
  
  map = L.map('map').setView([46.5, 2.2], 5);
  
  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    attribution: '© OpenStreetMap contributors',
    maxZoom: 19
  }).addTo(map);
  
  addMarkers(organizations);
}

function addMarkers(orgs) {
  markers.forEach(marker => map.removeLayer(marker));
  markers = [];
  
  orgs.forEach(org => {
    const marker = L.marker([org.lat, org.lng]).addTo(map);
    const popupContent = `
      <div class="org-popup">
        <h4>${org.name}</h4>
        <p><strong>Adresse :</strong> ${org.address}</p>
        <p><strong>Téléphone :</strong> <a href="tel:${org.phone}">${org.phone}</a></p>
        <p><strong>Email :</strong> <a href="mailto:${org.email}">${org.email}</a></p>
        <p><strong>Site :</strong> <a href="https://${org.website}" target="_blank">${org.website}</a></p>
      </div>
    `;
    marker.bindPopup(popupContent);
    markers.push(marker);
  });
}

function formatOrgsList(orgs) {
  const grid = document.getElementById('orgGrid');
  if (!grid) return;
  grid.innerHTML = orgs.map(org => `
    <div class="org-card">
      <h4>${org.name}</h4>
      <div class="org-info">
        <div><strong>Adresse :</strong><br/>${org.address}</div>
        <div><strong>Téléphone :</strong><br/><a href="tel:${org.phone}">${org.phone}</a></div>
        <div><strong>Email :</strong><br/><a href="mailto:${org.email}">${org.email}</a></div>
        <div><strong>Site :</strong><br/><a href="https://${org.website}" target="_blank">${org.website}</a></div>
      </div>
    </div>
  `).join('');
}

const searchBtn = document.getElementById('searchBtn');
const searchInput = document.getElementById('searchLocation');

if (searchBtn) {
  searchBtn.addEventListener('click', () => {
    const query = searchInput.value.toLowerCase().trim();
    if (!query) {
      alert('Veuillez entrer une ville ou un code postal.');
      return;
    }
    
    fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(query)}&addresstype=city&limit=1`)
      .then(res => res.json())
      .then(data => {
        if (data.length > 0) {
          const result = data[0];
          if (map) map.setView([result.lat, result.lon], 10);
          searchInput.value = '';
        } else {
          alert('Lieu non trouvé. Veuillez vérifier votre recherche.');
        }
      })
      .catch(err => console.error('Erreur de recherche:', err));
  });

  searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') searchBtn.click();
  });
}

formatOrgsList(organizations);
setTimeout(initMap, 100);
