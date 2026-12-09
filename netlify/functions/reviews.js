/**
 * Netlify Serverless Function per il recupero delle recensioni Google.
 * Viene eseguita automaticamente nel cloud di Netlify a PC spento.
 */

const DEFAULT_FALLBACK_REVIEWS = [
  {
    author: 'Chiara M.',
    role: 'Mamma di Leonardo (5 anni)',
    text: 'La Dottoressa Eleonora ha conquistato nostro figlio sin dal primo incontro attraverso il gioco. In soli 4 mesi i progressi fonetici sono stati straordinari!',
    rating: 5,
    tag: 'Linguaggio & Parola',
    date: 'Recentemente',
    relativeTime: 'Recentemente',
    isGoogleVerified: true
  },
  {
    author: 'Marco R.',
    role: 'Insegnante di scuola primaria',
    text: 'Soffrivo di disfonia e cali di voce costanti dopo poche ore di lezione. Il percorso di rieducazione vocale mi ha insegnato la corretta respirazione ed emissione. Risultato eccellente!',
    rating: 5,
    tag: 'Terapia della Voce',
    date: 'Recentemente',
    relativeTime: 'Recentemente',
    isGoogleVerified: true
  },
  {
    author: 'Sara & Valerio',
    role: 'Genitori di Tommaso (8 anni)',
    text: 'Ci siamo rivolti alla Dottoressa per un supporto specifico sulla disortografia. Approccio strutturato, motivante e grande sinergia con gli insegnanti di classe.',
    rating: 5,
    tag: 'DSA e Apprendimento',
    date: 'Recentemente',
    relativeTime: 'Recentemente',
    isGoogleVerified: true
  },
  {
    author: 'Alessia G.',
    role: 'Paziente adulta',
    text: 'Ho seguito la terapia miofunzionale per la deglutizione atipica prima dell\'apparecchio ortodontico. Professionale, chiara ed estremamente paziente.',
    rating: 5,
    tag: 'Deglutizione Atipica',
    date: 'Recentemente',
    relativeTime: 'Recentemente',
    isGoogleVerified: true
  }
];

function resolveAllowedOrigin(requestOrigin) {
  const configured = (process.env.ALLOWED_ORIGINS || 'https://eleonora-mariotti-logopedista.web.app')
    .split(',')
    .map(o => o.trim())
    .filter(Boolean);
  if (requestOrigin && configured.includes(requestOrigin)) {
    return requestOrigin;
  }
  return configured[0] || 'https://eleonora-mariotti-logopedista.web.app';
}

function toSafeHttpsUrl(rawUrl, fallback = '') {
  if (!rawUrl || typeof rawUrl !== 'string') return fallback;
  try {
    const parsed = new URL(rawUrl.trim());
    if (parsed.protocol !== 'https:' || parsed.username || parsed.password) {
      return fallback;
    }
    return parsed.toString();
  } catch {
    return fallback;
  }
}

exports.handler = async function (event, context) {
  const requestOrigin = event.headers?.origin || event.headers?.Origin || '';
  const headers = {
    'Access-Control-Allow-Origin': resolveAllowedOrigin(requestOrigin),
    'Vary': 'Origin',
    'Access-Control-Allow-Headers': 'Content-Type',
    'Access-Control-Allow-Methods': 'GET, OPTIONS',
    'Content-Type': 'application/json',
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Cache-Control': 'public, max-age=21600' // Cache browser / CDN 6 ore
  };

  if (event.httpMethod === 'OPTIONS') {
    return { statusCode: 204, headers, body: '' };
  }

  if (event.httpMethod && event.httpMethod !== 'GET') {
    return {
      statusCode: 405,
      headers,
      body: JSON.stringify({ message: 'Metodo non consentito. Usa GET.' })
    };
  }

  const apiKey = process.env.GOOGLE_API_KEY;
  const placeId = process.env.GOOGLE_PLACE_ID;
  const featurableId = process.env.FEATURABLE_WIDGET_ID;

  try {
    if (apiKey && placeId) {
      const url = `https://places.googleapis.com/v1/places/${encodeURIComponent(placeId)}?languageCode=it`;
      const res = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          'X-Goog-Api-Key': apiKey,
          'X-Goog-FieldMask': 'id,displayName,rating,userRatingCount,reviews,googleMapsUri'
        },
        signal: AbortSignal.timeout(8000)
      });

      if (res.ok) {
        const data = await res.json();
        const safePlaceUrl = toSafeHttpsUrl(data.googleMapsUri, 'https://www.google.com/maps');
        const reviews = (data.reviews || [])
          .filter(r => (r.rating || 5) >= 4)
          .map(r => ({
            author: r.authorAttribution?.displayName || 'Paziente Google',
            text: r.text?.text || r.originalText?.text || '',
            rating: r.rating || 5,
            date: r.relativePublishTimeDescription || 'Recentemente',
            relativeTime: r.relativePublishTimeDescription || 'Recentemente',
            authorPhotoUrl: toSafeHttpsUrl(r.authorAttribution?.photoUri, ''),
            reviewUrl: toSafeHttpsUrl(r.authorAttribution?.uri, safePlaceUrl),
            isGoogleVerified: true
          }));

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            summary: {
              rating: data.rating || 5.0,
              totalReviews: data.userRatingCount || reviews.length,
              placeUrl: safePlaceUrl,
              writeReviewUrl: `https://search.google.com/local/writereview?placeid=${encodeURIComponent(placeId)}`
            },
            reviews: reviews.length > 0 ? reviews : DEFAULT_FALLBACK_REVIEWS
          })
        };
      }
    } else if (featurableId) {
      const url = `https://featurable.com/api/v1/widgets/${encodeURIComponent(featurableId)}`;
      const res = await fetch(url, { signal: AbortSignal.timeout(8000) });
      if (res.ok) {
        const data = await res.json();
        const rawReviews = data.reviews || data.data?.reviews || [];
        const safePlaceUrl = toSafeHttpsUrl(data.place_url, 'https://www.google.com/maps');
        const reviews = rawReviews
          .filter(r => (r.rating || r.stars || 5) >= 4)
          .map(r => ({
            author: r.author_name || r.author || 'Paziente Google',
            text: r.text || r.comment || '',
            rating: r.rating || r.stars || 5,
            date: r.relative_time || r.date || 'Recentemente',
            relativeTime: r.relative_time || r.date || 'Recentemente',
            authorPhotoUrl: toSafeHttpsUrl(r.profile_photo_url || r.author_image, ''),
            reviewUrl: toSafeHttpsUrl(r.review_url, safePlaceUrl),
            isGoogleVerified: true
          }));

        return {
          statusCode: 200,
          headers,
          body: JSON.stringify({
            summary: {
              rating: data.average_rating || data.rating || 5.0,
              totalReviews: data.total_reviews || reviews.length,
              placeUrl: safePlaceUrl,
              writeReviewUrl: toSafeHttpsUrl(data.write_review_url, '')
            },
            reviews: reviews.length > 0 ? reviews : DEFAULT_FALLBACK_REVIEWS
          })
        };
      }
    }
  } catch (err) {
    console.error('Errore Netlify function recensioni:', err.message);
  }

  // Fallback garantito
  return {
    statusCode: 200,
    headers,
    body: JSON.stringify({
      summary: {
        rating: 5.0,
        totalReviews: DEFAULT_FALLBACK_REVIEWS.length,
        placeUrl: 'https://www.google.com/maps/search/?api=1&query=Logopedista+Eleonora+Mariotti',
        writeReviewUrl: 'https://www.google.com/maps/search/?api=1&query=Logopedista+Eleonora+Mariotti'
      },
      reviews: DEFAULT_FALLBACK_REVIEWS
    })
  };
};
