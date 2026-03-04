const API_BASE = 'http://127.0.0.1:5000';

// ---- DOM refs ----
const form        = document.getElementById('prediction-form');
const locationSel = document.getElementById('location');
const sqftInput   = document.getElementById('sqft');
const bhkInput    = document.getElementById('bhk');
const bathInput   = document.getElementById('bath');
const estimateBtn = document.getElementById('estimate-btn');
const btnText     = estimateBtn.querySelector('.btn-text');
const btnLoader   = estimateBtn.querySelector('.btn-loader');
const resultBox   = document.getElementById('result');
const resultValue = document.getElementById('result-value');
const errorMsg    = document.getElementById('error-msg');

// ---- Load locations on page load ----
async function loadLocations() {
  try {
    const res = await fetch(`${API_BASE}/get_location_names`);
    if (!res.ok) throw new Error('Failed to load locations');
    const data = await res.json();

    data.locations.forEach(loc => {
      const opt = document.createElement('option');
      opt.value = loc;
      opt.textContent = loc;
      locationSel.appendChild(opt);
    });
  } catch (err) {
    showError('Could not load locations. Is the Flask server running?');
  }
}

// ---- Stepper buttons ----
document.querySelectorAll('.step-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const targetId = btn.dataset.target;
    const action   = btn.dataset.action;
    const input    = document.getElementById(targetId);
    let val = parseInt(input.value, 10);
    const min = parseInt(input.min, 10);
    const max = parseInt(input.max, 10);

    if (action === 'inc' && val < max) input.value = val + 1;
    if (action === 'dec' && val > min) input.value = val - 1;
  });
});

// ---- Form submit ----
form.addEventListener('submit', async (e) => {
  e.preventDefault();
  clearMessages();

  const location = locationSel.value;
  const sqft     = parseFloat(sqftInput.value);
  const bhk      = parseInt(bhkInput.value, 10);
  const bath     = parseInt(bathInput.value, 10);

  if (!location) { showError('Please select a location.'); return; }
  if (!sqft || sqft <= 0) { showError('Please enter a valid square footage.'); return; }

  setLoading(true);

  try {
    const res = await fetch(`${API_BASE}/predict_home_price`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ location, total_sqft: sqft, bhk, bath })
    });

    if (!res.ok) throw new Error(`Server error: ${res.status}`);
    const data = await res.json();

    showResult(data.estimated_price);
  } catch (err) {
    console.error('Prediction error:', err);
    showError(`Prediction failed: ${err.message}. Check the browser console (F12) for details.`);
  } finally {
    setLoading(false);
  }
});

// ---- Helpers ----
function setLoading(on) {
  estimateBtn.disabled = on;
  btnText.hidden  = on;
  btnLoader.hidden = !on;
}

function clearMessages() {
  resultBox.hidden = true;
  errorMsg.hidden  = true;
  errorMsg.textContent = '';
}

function showResult(price) {
  resultValue.textContent = `₹ ${price.toLocaleString('en-IN')} L`;
  resultBox.hidden = false;
  resultBox.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function showError(msg) {
  errorMsg.textContent = msg;
  errorMsg.hidden = false;
}

// ---- Init ----
loadLocations();