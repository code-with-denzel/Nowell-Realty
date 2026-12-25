// Nowell public site: property catalogue and enquiry form.
const db = window.supabase?.createClient(
  'https://sosohahvhejsjvdhfdxb.supabase.co',
  'sb_publishable_Y9T3z62WJlVWinCWAlCxlw_JuE4TU47'
) || null;

const $ = selector => document.querySelector(selector);
const form = $('#form');
let homes = [];
let activeFilter = '';

// Replace presentation photography with approved property images before launch.
const samplePhotos = [
  'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600210492486-724fe5c67fb0?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600566753086-00f18fb6b3ea?auto=format&fit=crop&w=1200&q=85',
  'https://images.unsplash.com/photo-1600607687920-4e2a09cf159d?auto=format&fit=crop&w=1200&q=85'
];

// Presentation listings appear only when no published inventory is available.
const demoHomes = [
  { id: 'sample-01', title: 'The Olive Residence', location: 'Karen, Nairobi', listing_type: 'sale', bedrooms: 4, bathrooms: 4, price: 48500000, currency: 'KES', price_period: 'total', is_available: true, is_sample: true, photo: samplePhotos[0] },
  { id: 'sample-02', title: 'The Sienna Apartment', location: 'Kilimani, Nairobi', listing_type: 'long_term_rent', bedrooms: 2, bathrooms: 2, price: 145000, currency: 'KES', price_period: 'month', is_available: true, is_sample: true, photo: samplePhotos[1] },
  { id: 'sample-03', title: 'The Courtyard House', location: 'Runda, Nairobi', listing_type: 'sale', bedrooms: 5, bathrooms: 5, price: 72000000, currency: 'KES', price_period: 'total', is_available: true, is_sample: true, photo: samplePhotos[2] },
  { id: 'sample-04', title: 'The Sol Studio', location: 'Westlands, Nairobi', listing_type: 'short_stay', bedrooms: 1, bathrooms: 1, price: 8500, currency: 'KES', price_period: 'night', is_available: true, is_sample: true, photo: samplePhotos[3] },
  { id: 'sample-05', title: 'The Aria Penthouse', location: 'Lavington, Nairobi', listing_type: 'long_term_rent', bedrooms: 3, bathrooms: 3, price: 280000, currency: 'KES', price_period: 'month', is_available: true, is_sample: true, photo: samplePhotos[0] },
  { id: 'sample-06', title: 'The Haven Retreat', location: 'Limuru, Kiambu', listing_type: 'short_stay', bedrooms: 3, bathrooms: 2, price: 22000, currency: 'KES', price_period: 'night', is_available: true, is_sample: true, photo: samplePhotos[2] }
];

const make = (tag, text = '', className = '') => {
  const node = document.createElement(tag);
  node.textContent = text;
  node.className = className;
  return node;
};

// Reveal section content as it enters the viewport.
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('in');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });

document.querySelectorAll('.reveal, .section-kicker').forEach(node => revealObserver.observe(node));

// Draw the hero's ambient particle effect.
const canvas = $('.particle-field');
const context = canvas?.getContext('2d');
let particles = [];
let animationFrame;

function setupParticles() {
  const bounds = canvas.getBoundingClientRect();
  const pixelRatio = Math.min(window.devicePixelRatio || 1, 1.5);
  canvas.width = Math.floor(bounds.width * pixelRatio);
  canvas.height = Math.floor(bounds.height * pixelRatio);
  context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  const count = Math.min(58, Math.floor(bounds.width / 20));
  particles = Array.from({ length: count }, () => ({
    x: Math.random() * bounds.width,
    y: Math.random() * bounds.height,
    radius: Math.random() * 1.5 + 0.4,
    speed: Math.random() * 0.22 + 0.06,
    drift: (Math.random() - 0.5) * 0.16
  }));
}

function drawParticles() {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  context.clearRect(0, 0, width, height);
  particles.forEach((particle, index) => {
    particle.y -= particle.speed;
    particle.x += particle.drift;
    if (particle.y < -5) { particle.y = height + 5; particle.x = Math.random() * width; }
    if (particle.x < -5) particle.x = width + 5;
    if (particle.x > width + 5) particle.x = -5;
    context.beginPath();
    context.arc(particle.x, particle.y, particle.radius, 0, Math.PI * 2);
    context.fillStyle = 'rgba(235, 211, 188, .62)';
    context.fill();

    for (let next = index + 1; next < particles.length; next += 1) {
      const other = particles[next];
      const distance = Math.hypot(particle.x - other.x, particle.y - other.y);
      if (distance < 105) {
        context.beginPath();
        context.moveTo(particle.x, particle.y);
        context.lineTo(other.x, other.y);
        context.strokeStyle = `rgba(235, 211, 188, ${0.12 * (1 - distance / 105)})`;
        context.lineWidth = 0.6;
        context.stroke();
      }
    }
  });
  animationFrame = requestAnimationFrame(drawParticles);
}

if (canvas && !window.matchMedia('(prefers-reduced-motion: reduce)').matches && context) {
  setupParticles();
  drawParticles();
  window.addEventListener('resize', setupParticles, { passive: true });
} else {
  canvas.hidden = true;
}

// Header, mobile navigation and cursor spotlight.
const header = $('#siteHeader');
const menuToggle = $('.menu-toggle');
window.addEventListener('scroll', () => header.classList.toggle('scrolled', window.scrollY > 35), { passive: true });

menuToggle.addEventListener('click', () => {
  const open = header.classList.toggle('menu-open');
  menuToggle.setAttribute('aria-expanded', String(open));
});
document.querySelectorAll('nav a').forEach(link => link.addEventListener('click', () => {
  header.classList.remove('menu-open');
  menuToggle.setAttribute('aria-expanded', 'false');
}));

const glow = $('.cursor-glow');
if (window.matchMedia('(pointer:fine)').matches) {
  window.addEventListener('pointermove', event => {
    glow.style.left = `${event.clientX}px`;
    glow.style.top = `${event.clientY}px`;
    glow.style.opacity = '1';
  }, { passive: true });
  document.addEventListener('pointerleave', () => { glow.style.opacity = '0'; });
}

// Use the first uploaded property image, with a presentation image as fallback.
function propertyImage(property, index) {
  if (property.photo) return property.photo;
  const images = [...(property.property_images || [])].sort((a, b) => a.sort_order - b.sort_order);
  if (images.length && db) {
    return db.storage.from('property-images').getPublicUrl(images[0].storage_path).data.publicUrl;
  }
  return samplePhotos[index % samplePhotos.length];
}

function createPropertyCard(property, index) {
  const article = make('article', '', 'property-card');
  const photo = make('div', '', 'property-photo');
  const image = document.createElement('img');
  image.src = propertyImage(property, index);
  image.alt = property.title ? `${property.title}, ${property.location || 'Kenya'}` : 'Property photography';
  image.loading = 'lazy';
  image.onerror = () => { image.onerror = null; image.src = samplePhotos[index % samplePhotos.length]; };
  photo.append(image);

  const typeNames = { sale: 'For sale', long_term_rent: 'For rent', short_stay: 'Short stay' };
  photo.append(make('span', property.is_sample ? 'Concept property' : (typeNames[property.listing_type] || 'Featured home'), 'property-tag'));
  if (property.is_sample) article.classList.add('sample-card');

  const meta = make('div', '', 'property-meta');
  meta.append(make('span', typeNames[property.listing_type] || 'Property'), make('span', property.is_available ? 'Available' : 'Unavailable'));
  const title = make('h3', property.title || 'Featured residence');
  const details = make('p', `${property.location || 'Kenya'}${property.bedrooms ? ` · ${property.bedrooms} bed` : ''}${property.bathrooms ? ` · ${property.bathrooms} bath` : ''}`, 'details');

  const period = { total: '', month: ' / month', night: ' / night' }[property.price_period] || '';
  const price = property.price ? `${property.currency || 'KES'} ${Number(property.price).toLocaleString()}${period}` : 'Price on request';
  const priceNode = make('p', price, 'price');
  const action = make('a', 'Enquire about this home ↗', 'card-link');
  action.href = '#enquire';
  action.addEventListener('click', () => {
    if (form.elements.property && !String(property.id).startsWith('sample-')) form.elements.property.value = property.id;
  });

  article.append(photo, meta, title, details, priceNode, action);
  return article;
}

function renderProperties() {
  const visible = homes.filter(property => !activeFilter || property.listing_type === activeFilter);
  $('#list').replaceChildren(...visible.map((property, index) => createPropertyCard(property, index)));
  $('#status').textContent = visible.length
    ? (visible.some(property => property.is_sample) ? 'CONCEPT COLLECTION · SAMPLE LISTINGS FOR PRESENTATION' : `${visible.length} ${visible.length === 1 ? 'HOME' : 'HOMES'} IN THE COLLECTION`)
    : 'No homes in this collection just yet. Tell us what you are looking for and we will help you find it.';
  $('#status').classList.toggle('is-empty', !visible.length);
}

document.querySelectorAll('.filters button').forEach(button => {
  button.addEventListener('click', () => {
    activeFilter = button.dataset.t;
    document.querySelectorAll('.filters button').forEach(item => {
      item.setAttribute('aria-pressed', String(item === button));
    });
    renderProperties();
  });
});

async function loadProperties() {
  // Render presentation listings while published inventory loads.
  homes = demoHomes;
  renderProperties();

  if (!db) {
    $('#status').textContent = 'CONCEPT COLLECTION · SAMPLE LISTINGS FOR PRESENTATION';
    return;
  }

  try {
    const { data, error } = await db
      .from('properties')
      .select('*, property_images(storage_path, sort_order)')
      .eq('status', 'published')
      .order('is_featured', { ascending: false })
      .order('created_at', { ascending: false });

    if (error) throw error;

    // Published inventory takes priority when available.
    if (data && data.length) {
      homes = data;
      data.forEach(property => {
        if (![...form.elements.property.options].some(option => option.value === property.id)) {
          form.elements.property.add(new Option(property.title, property.id));
        }
      });
      renderProperties();
    }
  } catch (error) {
    console.error('Property catalogue error; keeping concept listings visible:', error);
    $('#status').textContent = 'CONCEPT COLLECTION · SAMPLE LISTINGS FOR PRESENTATION';
  }
}
async function loadContactDetails() {
  if (!db) return;
  const { data, error } = await db.from('settings').select('*').single();
  if (error || !data) return;

  const setLink = (selector, href, label) => {
    const link = $(selector);
    link.href = href;
    link.hidden = false;
    if (label) link.textContent = label;
  };

  const whatsapp = (data.whatsapp || data.phone || '').replace(/\D/g, '');
  if (whatsapp) setLink('#wa', `https://wa.me/${whatsapp}`, 'WhatsApp');
  if (data.phone) setLink('#call', `tel:${data.phone}`, `Call ${data.phone}`);
  if (data.tiktok?.startsWith('https://')) setLink('#tt', data.tiktok, 'TikTok');
}

form.addEventListener('submit', async event => {
  event.preventDefault();
  if (!db) { $('#result').textContent = 'Enquiries are being configured. Please contact us directly.'; return; }
  const button = form.querySelector('button[type="submit"]');
  const values = Object.fromEntries(new FormData(form));

  button.disabled = true;
  $('#result').textContent = 'Sending your enquiry…';

  try {
    const { error } = await db.rpc('submit_enquiry', {
      p_name: values.name,
      p_email: values.email,
      p_phone: values.phone,
      p_message: values.message,
      p_property: values.property || null
    });

    if (error) throw error;
    $('#result').textContent = 'Thank you. Your enquiry has been sent successfully.';
    form.reset();
  } catch (error) {
    console.error('Enquiry submission error:', error);
    $('#result').textContent = 'Your enquiry could not be sent. Please try again or contact us directly.';
  } finally {
    button.disabled = false;
  }
});

$('#year').textContent = new Date().getFullYear();
loadProperties();
loadContactDetails();
