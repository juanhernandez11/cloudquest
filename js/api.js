// CloudQuest — API Module
// Conecta con AWS Lambda + API Gateway
// La URL se configura después del deploy de Lambda

const API = (() => {
  // ⚠️ Reemplazar con la URL de API Gateway después del deploy
  const BASE_URL = window.CLOUDQUEST_API_URL || '';

  async function saveScore(payload) {
    // payload: { playerName, score, correct, wrong, bestStreak, category }
    if (!BASE_URL) {
      console.warn('[CloudQuest] API URL not configured — score not saved to DynamoDB');
      return { ok: false, reason: 'no-api' };
    }
    const res = await fetch(`${BASE_URL}/scores`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...payload,
        date: new Date().toISOString().split('T')[0]
      })
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  async function getRanking(limit = 20) {
    if (!BASE_URL) {
      throw new Error('API URL not configured');
    }
    const res = await fetch(`${BASE_URL}/scores?limit=${limit}`);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    return res.json();
  }

  return { saveScore, getRanking };
})();
